import sqlite3
import os
import json
import time
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ouroboros.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. New Enterprise Tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS workspaces (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        workspace_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(workspace_id) REFERENCES workspaces(id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS project_connectors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER NOT NULL,
        connector_type TEXT NOT NULL, -- 'url', 'prometheus', 'database', 'docker', 'ssh', 'cloud'
        name TEXT NOT NULL,
        config_json TEXT NOT NULL,    -- JSON configuration details (host, port, credentials, security scan parameters)
        status TEXT DEFAULT 'unknown',-- 'online', 'offline', 'error', 'unknown'
        last_check DATETIME,
        response_time_ms REAL,
        error_message TEXT,
        security_score REAL DEFAULT 100.0,
        security_details TEXT,        -- JSON string of SSL, Headers, CORS security details
        FOREIGN KEY(project_id) REFERENCES projects(id)
    )
    """)
    
    # Telemetry Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS telemetry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER DEFAULT 1,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        cpu_usage REAL,
        memory_usage REAL,
        disk_usage REAL,
        network_connections INTEGER,
        incoming_traffic_mbps REAL
    )
    """)
    
    # Threats Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS threats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER DEFAULT 1,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        severity TEXT,
        name TEXT,
        description TEXT,
        status TEXT
    )
    """)
    
    # Simulations Table (Generated timelines)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS simulations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER DEFAULT 1,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        timeline_name TEXT,
        health_progression TEXT,       -- JSON array of future simulated health scores
        performance_progression TEXT,  -- JSON array of future simulated performance scores
        threat_progression TEXT,       -- JSON array of future simulated threat levels
        recommendation_action TEXT,
        score REAL
    )
    """)
    
    # Actions Table (Remediations)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS actions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER DEFAULT 1,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        action_type TEXT,
        description TEXT,
        command TEXT,
        status TEXT,                  -- 'Pending', 'Executed', 'Ignored'
        execution_timestamp TEXT
    )
    """)
    
    # Feedback Table (For the Learning Agent)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        action_id INTEGER,
        rating INTEGER,               -- 1 for successful recovery, 0 for failure
        system_health_pre REAL,
        system_health_post REAL,
        accuracy_delta REAL,
        FOREIGN KEY (action_id) REFERENCES actions (id)
    )
    """)
    
    # Initial Learning stats table to store reinforcement coefficient
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS learning_state (
        key TEXT PRIMARY KEY,
        value REAL
    )
    """)
    
    # Seed default learning parameters if not exists
    cursor.execute("INSERT OR IGNORE INTO learning_state (key, value) VALUES ('accuracy_coefficient', 0.85)")
    cursor.execute("INSERT OR IGNORE INTO learning_state (key, value) VALUES ('learning_rate', 0.05)")
    
    # Ouroboros Memory Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS ouroboros_memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER DEFAULT 1,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        category TEXT,
        content TEXT,
        metadata_json TEXT
    )
    """)

    # Config / Settings Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS config (
        key TEXT PRIMARY KEY,
        value TEXT
    )
    """)
    cursor.execute("INSERT OR IGNORE INTO config (key, value) VALUES ('autonomous_mode', 'false')")
    
    # Database migrations: Alter existing tables to include project_id if they don't have it
    tables_to_migrate = ["telemetry", "threats", "simulations", "actions", "ouroboros_memory"]
    for table in tables_to_migrate:
        try:
            cursor.execute(f"ALTER TABLE {table} ADD COLUMN project_id INTEGER DEFAULT 1")
        except sqlite3.OperationalError:
            # Column already exists, safe to ignore
            pass

    # Seed default Workspace and Project
    cursor.execute("INSERT OR IGNORE INTO workspaces (id, name) VALUES (1, 'Default Workspace')")
    cursor.execute("INSERT OR IGNORE INTO projects (id, workspace_id, name, description) VALUES (1, 1, 'Local Host Server', 'Observability for the primary host server')")

    conn.commit()
    conn.close()

# Workspace Helper Functions
def get_workspaces():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM workspaces ORDER BY id ASC")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def add_workspace(name):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO workspaces (name) VALUES (?)", (name,))
        ws_id = cursor.lastrowid
        conn.commit()
        # Seed default project for new workspace
        cursor.execute("INSERT INTO projects (workspace_id, name, description) VALUES (?, ?, ?)", 
                       (ws_id, 'Primary Project', f'Auto-generated default project for {name}'))
        conn.commit()
        conn.close()
        return ws_id
    except sqlite3.IntegrityError:
        conn.close()
        return None

# Project Helper Functions
def get_projects(workspace_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM projects WHERE workspace_id = ? ORDER BY id ASC", (workspace_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def add_project(workspace_id, name, description=""):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO projects (workspace_id, name, description) VALUES (?, ?, ?)", 
                   (workspace_id, name, description))
    p_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return p_id

def delete_project(project_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM project_connectors WHERE project_id = ?", (project_id,))
    cursor.execute("DELETE FROM telemetry WHERE project_id = ?", (project_id,))
    cursor.execute("DELETE FROM threats WHERE project_id = ?", (project_id,))
    cursor.execute("DELETE FROM simulations WHERE project_id = ?", (project_id,))
    cursor.execute("DELETE FROM actions WHERE project_id = ?", (project_id,))
    cursor.execute("DELETE FROM projects WHERE id = ?", (project_id,))
    conn.commit()
    conn.close()
    return True

# Connector Helper Functions
def get_connectors(project_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM project_connectors WHERE project_id = ? ORDER BY id ASC", (project_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def get_all_connectors():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM project_connectors")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def add_connector(project_id, connector_type, name, config_json):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO project_connectors (project_id, connector_type, name, config_json, status)
    VALUES (?, ?, ?, ?, 'unknown')
    """, (project_id, connector_type, name, config_json))
    c_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return c_id

def delete_connector(connector_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM project_connectors WHERE id = ?", (connector_id,))
    conn.commit()
    conn.close()
    return True

def update_connector_status(connector_id, status, response_time, error_message=None, security_score=100.0, security_details=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    UPDATE project_connectors 
    SET status = ?, last_check = CURRENT_TIMESTAMP, response_time_ms = ?, error_message = ?, security_score = ?, security_details = ?
    WHERE id = ?
    """, (status, response_time, error_message, security_score, security_details, connector_id))
    conn.commit()
    conn.close()

# Telemetry Helper Functions
def add_telemetry(cpu, memory, disk, connections, traffic, project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO telemetry (cpu_usage, memory_usage, disk_usage, network_connections, incoming_traffic_mbps, project_id)
    VALUES (?, ?, ?, ?, ?, ?)
    """, (cpu, memory, disk, connections, traffic, project_id))
    conn.commit()
    conn.close()

def get_recent_telemetry(limit=50, project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM telemetry WHERE project_id = ? ORDER BY id DESC LIMIT ?", (project_id, limit))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in reversed(rows)]

# Threats Helper Functions
def add_threat(severity, name, description, status="Active", project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO threats (severity, name, description, status, project_id)
    VALUES (?, ?, ?, ?, ?)
    """, (severity, name, description, status, project_id))
    threat_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return threat_id

def get_active_threats(project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM threats WHERE status = 'Active' AND project_id = ? ORDER BY id DESC", (project_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def resolve_threat(threat_id, status="Mitigated"):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE threats SET status = ? WHERE id = ?", (status, threat_id))
    conn.commit()
    conn.close()

def clear_all_threats(project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE threats SET status = 'Mitigated' WHERE status = 'Active' AND project_id = ?", (project_id,))
    conn.commit()
    conn.close()

# Simulations Helper Functions
def save_simulations(sims_list, project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM simulations WHERE project_id = ?", (project_id,))
    for sim in sims_list:
        cursor.execute("""
        INSERT INTO simulations (timeline_name, health_progression, performance_progression, threat_progression, recommendation_action, score, project_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            sim['timeline_name'],
            json.dumps(sim['health_progression']),
            json.dumps(sim['performance_progression']),
            json.dumps(sim['threat_progression']),
            sim['recommendation_action'],
            sim['score'],
            project_id
        ))
    conn.commit()
    conn.close()

def get_latest_simulations(project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM simulations WHERE project_id = ?", (project_id,))
    rows = cursor.fetchall()
    conn.close()
    result = []
    for row in rows:
        d = dict(row)
        d['health_progression'] = json.loads(d['health_progression'])
        d['performance_progression'] = json.loads(d['performance_progression'])
        d['threat_progression'] = json.loads(d['threat_progression'])
        result.append(d)
    return result

# Actions Helper Functions
def add_action(action_type, description, command, status="Pending", project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO actions (action_type, description, command, status, project_id)
    VALUES (?, ?, ?, ?, ?)
    """, (action_type, description, command, status, project_id))
    action_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return action_id

def get_pending_actions(project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM actions WHERE status = 'Pending' AND project_id = ? ORDER BY id DESC", (project_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

def update_action_status(action_id, status):
    conn = get_db_connection()
    cursor = conn.cursor()
    now_str = datetime.now().isoformat()
    cursor.execute("""
    UPDATE actions SET status = ?, execution_timestamp = ? WHERE id = ?
    """, (status, now_str, action_id))
    conn.commit()
    conn.close()

def get_recent_actions(limit=20, project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM actions WHERE project_id = ? ORDER BY id DESC LIMIT ?", (project_id, limit))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

# Learning Agent Helper Functions
def log_feedback(action_id, rating, system_health_pre, system_health_post, accuracy_delta):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO feedback (action_id, rating, system_health_pre, system_health_post, accuracy_delta)
    VALUES (?, ?, ?, ?, ?)
    """, (action_id, rating, system_health_pre, system_health_post, accuracy_delta))
    
    cursor.execute("SELECT value FROM learning_state WHERE key = 'accuracy_coefficient'")
    row = cursor.fetchone()
    current_coeff = row['value'] if row else 0.85
    
    cursor.execute("SELECT value FROM learning_state WHERE key = 'learning_rate'")
    row = cursor.fetchone()
    lr = row['value'] if row else 0.05
    
    adjustment = lr * (rating - 0.5) * 2
    new_coeff = min(max(current_coeff + adjustment, 0.5), 0.99)
    
    cursor.execute("INSERT OR REPLACE INTO learning_state (key, value) VALUES ('accuracy_coefficient', ?)", (new_coeff,))
    conn.commit()
    conn.close()
    return new_coeff

def get_learning_stats():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT value FROM learning_state WHERE key = 'accuracy_coefficient'")
    row = cursor.fetchone()
    accuracy_coeff = row['value'] if row else 0.85
    
    cursor.execute("SELECT count(*) as total FROM feedback")
    total_feedbacks = cursor.fetchone()['total']
    
    cursor.execute("SELECT count(*) as success FROM feedback WHERE rating = 1")
    success_feedbacks = cursor.fetchone()['success']
    
    cursor.execute("SELECT * FROM feedback ORDER BY id DESC LIMIT 10")
    recent_feedbacks = [dict(r) for r in cursor.fetchall()]
    
    conn.close()
    
    success_rate = (success_feedbacks / total_feedbacks) if total_feedbacks > 0 else 1.0
    
    return {
        "accuracy_coefficient": round(accuracy_coeff, 4),
        "total_feedbacks": total_feedbacks,
        "success_feedbacks": success_feedbacks,
        "success_rate": round(success_rate, 4),
        "recent_history": recent_feedbacks
    }

def prune_old_telemetry(keep_limit=100, project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) as count FROM telemetry WHERE project_id = ?", (project_id,))
    count = cursor.fetchone()['count']
    if count > keep_limit:
        cursor.execute("""
        DELETE FROM telemetry WHERE project_id = ? AND id NOT IN (
            SELECT id FROM telemetry WHERE project_id = ? ORDER BY id DESC LIMIT ?
        )
        """, (project_id, project_id, keep_limit))
        conn.commit()
    conn.close()

# Ouroboros Memory Helper Functions
def add_memory_record(category, content, metadata_json, project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO ouroboros_memory (category, content, metadata_json, project_id)
    VALUES (?, ?, ?, ?)
    """, (category, content, metadata_json, project_id))
    conn.commit()
    conn.close()

def get_memory_records(category=None, limit=20, project_id=1):
    conn = get_db_connection()
    cursor = conn.cursor()
    if category:
        cursor.execute("""
        SELECT * FROM ouroboros_memory WHERE category = ? AND project_id = ? ORDER BY id DESC LIMIT ?
        """, (category, project_id, limit))
    else:
        cursor.execute("""
        SELECT * FROM ouroboros_memory WHERE project_id = ? ORDER BY id DESC LIMIT ?
        """, (project_id, limit))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

# Config Helper Functions
def set_config_value(key, value):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)
    """, (key, str(value)))
    conn.commit()
    conn.close()

def get_config_value(key, default=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT value FROM config WHERE key = ?", (key,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return row['value']
    return default

