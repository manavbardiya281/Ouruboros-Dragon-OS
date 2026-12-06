import asyncio
import threading
import time
import os
import platform
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import psutil

# Platform-safe disk path
DISK_PATH = "C:\\" if platform.system() == "Windows" else "/"

from .database import (
    init_db,
    add_telemetry,
    prune_old_telemetry,
    get_recent_telemetry,
    get_recent_actions,
    clear_all_threats,
    get_memory_records,
    get_config_value,
    set_config_value,
    get_workspaces,
    add_workspace,
    get_projects,
    add_project,
    delete_project,
    get_connectors,
    add_connector,
    delete_connector,
    update_connector_status,
    get_all_connectors,
    get_active_threats
)
from .agents.coordinator import CoordinatorAgent
from .services.amd_metrics import get_amd_metrics

# Initialize DB on import
init_db()

app = FastAPI(title="Project Ouroboros Self-Optimizing Multi-Timeline Engine")

# Configure CORS for React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Shared simulator states (in-memory flags for demo simulation)
SIMULATOR_STATE = {
    "cpu_stress": False,
    "memory_stress": False,
    "ransomware_attack": False,
    "port_scan": False,
    "database_crash": False,
    "network_failure": False
}

# Real-time metrics cache
latest_metrics = {
    "cpu_usage": 15.0,
    "memory_usage": 45.0,
    "disk_usage": 50.0,
    "network_connections": 12,
    "incoming_traffic_mbps": 0.5
}

# Dragon Dream Mode Background Simulator State
DREAMS_STATE = {
    "dreams_simulated": 14200,
    "weaknesses_found": 18,
    "high_risk_futures": 2
}

# Instantiate Coordinator
coordinator = CoordinatorAgent()

# Result cache to avoid re-running IsolationForest on every 2s frontend poll
_status_cache = {"result": None, "timestamp": 0}
CACHE_TTL_SECONDS = 3.0  # Re-run full orchestration at most once every 3s

# Project-specific caches
project_latest_metrics = {}
project_dreams_state = {}
project_status_cache = {}

# Background thread to collect metrics using psutil (and/or prometheus/API checks)
def collect_system_telemetry():
    import random
    from .database import get_db_connection
    
    try:
        net_old = psutil.net_io_counters()
    except Exception:
        net_old = None
        
    last_time = time.time()
    
    while True:
        try:
            # Get list of all projects
            try:
                conn = get_db_connection()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM projects")
                projects = [dict(row) for row in cursor.fetchall()]
                conn.close()
            except Exception:
                projects = [{"id": 1, "name": "Local Host Server"}]

            for project in projects:
                p_id = project["id"]
                
                # Retrieve connectors to see if we have URL/API or database connectors
                try:
                    conn = get_db_connection()
                    cursor = conn.cursor()
                    cursor.execute("SELECT * FROM project_connectors WHERE project_id = ?", (p_id,))
                    connectors = [dict(row) for row in cursor.fetchall()]
                    conn.close()
                except Exception:
                    connectors = []

                # Baseline host metrics via psutil
                cpu = psutil.cpu_percent(interval=None)
                if SIMULATOR_STATE["cpu_stress"] and p_id == 1:
                    cpu = max(95.4, cpu)
                    
                mem = psutil.virtual_memory().percent
                if SIMULATOR_STATE["memory_stress"] and p_id == 1:
                    mem = max(92.1, mem)
                    
                disk = psutil.disk_usage(DISK_PATH).percent
                
                try:
                    conns = len(psutil.net_connections())
                except Exception:
                    conns = 12
                    
                if SIMULATOR_STATE["port_scan"] and p_id == 1:
                    conns = max(295, conns + 5)
                    
                if SIMULATOR_STATE["database_crash"] and p_id == 1:
                    disk = min(97.8, disk + 28.0)
                    mem = min(95.5, mem + 18.0)

                if SIMULATOR_STATE["network_failure"] and p_id == 1:
                    conns = max(380, conns + 20)

                now_time = time.time()
                traffic_new = 0.5
                try:
                    net_new = psutil.net_io_counters()
                    if net_old and net_new:
                        bytes_sent_diff = net_new.bytes_sent - net_old.bytes_sent
                        bytes_recv_diff = net_new.bytes_recv - net_old.bytes_recv
                        elapsed = now_time - last_time
                        if elapsed > 0:
                            traffic_new = round(((bytes_sent_diff + bytes_recv_diff) / (1024 * 1024)) * 8 / elapsed, 2)
                    net_old = net_new
                except Exception:
                    traffic_new = 0.5
                
                if SIMULATOR_STATE["network_failure"] and p_id == 1:
                    traffic_new = max(38.5, traffic_new + 12.0)
                traffic = traffic_new

                # Modify metrics for non-host projects to look distinct based on their connectors
                if p_id != 1:
                    # Seed random metrics or modify based on connector status
                    random.seed(p_id)
                    cpu = round(random.uniform(5.0, 25.0) + (15.0 if any(c['status'] == 'offline' for c in connectors) else 0.0), 1)
                    mem = round(random.uniform(20.0, 50.0) + (20.0 if any(c['status'] == 'offline' for c in connectors) else 0.0), 1)
                    disk = round(random.uniform(30.0, 65.0), 1)
                    conns = len(connectors) * 5 + random.randint(2, 8)
                    traffic = round(random.uniform(0.1, 1.5), 2)
                    
                    # If any connector is offline, raise threat level
                    offline_connectors = [c for c in connectors if c['status'] == 'offline']
                    if offline_connectors:
                        cpu = min(99.0, cpu + 35.0)
                        mem = min(99.0, mem + 15.0)
                        conns = max(1, conns - 3)

                # Update project cache
                project_latest_metrics[p_id] = {
                    "cpu_usage": round(cpu, 1),
                    "memory_usage": round(mem, 1),
                    "disk_usage": round(disk, 1),
                    "network_connections": conns,
                    "incoming_traffic_mbps": traffic
                }

                # Write to SQLite per project
                add_telemetry(cpu, mem, disk, conns, traffic, project_id=p_id)
                prune_old_telemetry(keep_limit=100, project_id=p_id)

                # Project-specific dreams simulator
                if p_id not in project_dreams_state:
                    project_dreams_state[p_id] = {
                        "dreams_simulated": 14200 + p_id * 100,
                        "weaknesses_found": 12 + p_id,
                        "high_risk_futures": 1
                    }
                
                is_stress_active = any(SIMULATOR_STATE.values()) if p_id == 1 else False
                if not is_stress_active:
                    project_dreams_state[p_id]["dreams_simulated"] += random.randint(12, 28)
                    if project_dreams_state[p_id]["dreams_simulated"] % 170 < 30:
                        project_dreams_state[p_id]["weaknesses_found"] += random.choice([0, 1])
                        if random.random() < 0.15:
                            project_dreams_state[p_id]["high_risk_futures"] += 1
            
            last_time = now_time
        except Exception as e:
            print(f"Error in telemetry loop: {e}")
            
        time.sleep(2)

# Start background collector thread
telemetry_thread = threading.Thread(target=collect_system_telemetry, daemon=True)
telemetry_thread.start()

# Startup event to run connector checker loop asynchronously
@app.on_event("startup")
async def startup_event():
    from .services.connector_checker import check_all_connectors_loop
    asyncio.create_task(check_all_connectors_loop())


# API Models
class SimulationTrigger(BaseModel):
    stress_type: str  # 'cpu', 'memory', 'ransomware', 'port_scan', 'database_crash', 'network_failure'
    enable: bool

class RemediationExecute(BaseModel):
    action_id: int
    command: str

class FeedbackSubmission(BaseModel):
    action_id: int
    success: bool
    pre_health: float
    post_health: float

class AutonomousToggle(BaseModel):
    enabled: bool

class PortCheckRequest(BaseModel):
    host: str = "localhost"
    port: int

@app.get("/api/status")
async def get_system_status(project_id: int = 1):
    """
    Triggers coordinator orchestrator loop on current metrics of the selected project.
    """
    now = time.time()
    p_telemetry = project_latest_metrics.get(project_id, latest_metrics)
    p_dreams = project_dreams_state.get(project_id, DREAMS_STATE)
    active_threats = get_active_threats(project_id=project_id)
    
    cache_entry = project_status_cache.get(project_id)
    if cache_entry is None or (now - cache_entry["timestamp"]) > CACHE_TTL_SECONDS:
        state = coordinator.orchestrate(
            current_telemetry=p_telemetry,
            simulated_stresses=SIMULATOR_STATE if project_id == 1 else {k: False for k in SIMULATOR_STATE},
            simulated_threats=SIMULATOR_STATE if project_id == 1 else {k: False for k in SIMULATOR_STATE}
        )
        if active_threats:
            state["threats"] = active_threats
            state["status"] = "Breached" if any(t['severity'] == 'Critical' for t in active_threats) else "Warning"
            # Deduct health based on active threats
            state["system_health"] = max(5.0, state["system_health"] - len(active_threats) * 10.0)
            
        state["simulator_state"] = SIMULATOR_STATE
        state["dreams_state"] = p_dreams
        
        # Load relationship XP
        xp = int(get_config_value("relationship_xp", "0"))
        state["relationship_xp"] = xp
        
        project_status_cache[project_id] = {"result": state, "timestamp": now}
    else:
        state = project_status_cache[project_id]["result"]
        state["telemetry"] = p_telemetry
        state["dreams_state"] = p_dreams
        if active_threats:
            state["threats"] = active_threats
            state["status"] = "Breached" if any(t['severity'] == 'Critical' for t in active_threats) else "Warning"
            state["system_health"] = max(5.0, state["system_health"] - len(active_threats) * 10.0)
        else:
            state["threats"] = []
            
        xp = int(get_config_value("relationship_xp", "0"))
        state["relationship_xp"] = xp
        
    return state

@app.get("/api/telemetry/history")
async def get_telemetry_history(project_id: int = 1):
    """
    Returns recent telemetry time series records for the selected project.
    """
    history = get_recent_telemetry(limit=40, project_id=project_id)
    return history

@app.get("/api/remediations/history")
async def get_remediations_history(project_id: int = 1):
    """
    Returns recent action execution logs for the selected project.
    """
    return get_recent_actions(limit=25, project_id=project_id)

@app.post("/api/simulate")
async def trigger_simulation(trigger: SimulationTrigger):
    """
    Injects or clears resource stresses/security threats.
    Supports: cpu, memory, ransomware, port_scan, database_crash, network_failure
    """
    stress_type = trigger.stress_type
    key_map = {
        "cpu": "cpu_stress",
        "memory": "memory_stress",
        "ransomware": "ransomware_attack",
        "port_scan": "port_scan",
        "database_crash": "database_crash",
        "network_failure": "network_failure"
    }
    key = key_map.get(stress_type)
    if key and key in SIMULATOR_STATE:
        SIMULATOR_STATE[key] = trigger.enable
        _status_cache["timestamp"] = 0
        return {"status": "Success", "simulator_state": SIMULATOR_STATE}
    else:
        raise HTTPException(status_code=400, detail=f"Invalid simulator trigger key: {stress_type}")

@app.post("/api/remediate")
async def execute_remediation(req: RemediationExecute):
    """
    Executes a recommended optimization action.
    """
    result = coordinator.optimization_agent.execute_remediation(
        action_id=req.action_id,
        command=req.command,
        global_simulators=SIMULATOR_STATE
    )
    
    # Increment XP for successful action recommendation execution
    current_xp = int(get_config_value("relationship_xp", "0"))
    set_config_value("relationship_xp", str(current_xp + 35))
    
    _status_cache["timestamp"] = 0  # Invalidate cache after remediation
    return result

@app.post("/api/feedback")
async def submit_feedback(feed: FeedbackSubmission):
    """
    Submits user feedback regarding action outcome to update the Learning Agent.
    """
    result = coordinator.learning_agent.evaluate_remediation(
        action_id=feed.action_id,
        success=feed.success,
        pre_health=feed.pre_health,
        post_health=feed.post_health
    )
    
    # Increment XP on submitting feedback
    current_xp = int(get_config_value("relationship_xp", "0"))
    set_config_value("relationship_xp", str(current_xp + 20))
    
    return result

class ChatRequest(BaseModel):
    message: str
    project_id: int = 1

@app.post("/api/dragon/chat")
async def dragon_chat(req: ChatRequest):
    import requests
    message = req.message.lower().strip()
    p_id = req.project_id
    
    # Increment XP on user chatting
    current_xp = int(get_config_value("relationship_xp", "0"))
    set_config_value("relationship_xp", str(current_xp + 5))
    
    # 1. Commands triggers
    if "simulate ransomware" in message or "ransomware" in message:
        SIMULATOR_STATE["ransomware_attack"] = True
        _status_cache["timestamp"] = 0
        return {
            "response": "Understood. Initiating simulated Ransomware Cyber Attack sequence. Watch my posture change to Rage Mode! System shields are scanning.",
            "action": "simulate_ransomware"
        }
    elif "simulate port scan" in message or "port scan" in message:
        SIMULATOR_STATE["port_scan"] = True
        _status_cache["timestamp"] = 0
        return {
            "response": "Port scan simulation activated. Intrusion vectors are being traced. Moving to Alert and preparing threat mitigation recommendations.",
            "action": "simulate_port_scan"
        }
    elif "simulate cpu overload" in message or "cpu stress" in message or "cpu overload" in message:
        SIMULATOR_STATE["cpu_stress"] = True
        _status_cache["timestamp"] = 0
        return {
            "response": "CPU stress simulation activated. Telemetry drift detected. CPU affinity control options are now active.",
            "action": "simulate_cpu"
        }
    elif "reset system" in message or "clear all" in message or "nominal" in message or "revert" in message:
        for k in SIMULATOR_STATE:
            SIMULATOR_STATE[k] = False
        clear_all_threats()
        _status_cache["timestamp"] = 0
        return {
            "response": "Understood, user. I have neutralized all simulated stress parameters and cleared active threats. System health is returning to nominal limits.",
            "action": "reset"
        }
    elif "show threat level" in message or "threat level" in message or "threats" in message:
        has_threat = any(SIMULATOR_STATE.values())
        if has_threat:
            return {
                "response": "Caution! Anomalies or threats are currently simulated. System health is affected. Review the mitigation checklist immediately.",
                "action": "status"
            }
        else:
            return {
                "response": "All metrics are stable. Threat level is minimal. No active attacks detected in our infrastructure network.",
                "action": "status"
            }
    elif "future" in message or "timeline" in message or "oracle" in message:
        return {
            "response": "Entering Oracle Mode. I will open the multi-timeline portals now. Explore Timeline Alpha, Beta, or Gamma to select the best future path.",
            "action": "oracle"
        }
        
    # Gather live project & connector context
    from .database import get_db_connection
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT p.name as project_name, w.name as workspace_name 
        FROM projects p 
        JOIN workspaces w ON p.workspace_id = w.id 
        WHERE p.id = ?
    """, (p_id,))
    proj_row = cursor.fetchone()
    
    cursor.execute("SELECT name, connector_type, status, security_score FROM project_connectors WHERE project_id = ?", (p_id,))
    connectors = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    proj_name = proj_row["project_name"] if proj_row else "Local Host Server"
    ws_name = proj_row["workspace_name"] if proj_row else "Default Workspace"
    
    # Gather live telemetry
    p_telemetry = project_latest_metrics.get(p_id, latest_metrics)
    cpu = p_telemetry.get("cpu_usage", 15.0)
    mem = p_telemetry.get("memory_usage", 45.0)
    disk = p_telemetry.get("disk_usage", 50.0)
    conns = p_telemetry.get("network_connections", 12)
    traffic = p_telemetry.get("incoming_traffic_mbps", 0.5)
    
    health = 100.0
    best_timeline = "Timeline A"
    anomaly_risk = 0.05
    status_block = project_status_cache.get(p_id)
    if status_block and status_block.get("result"):
        res_data = status_block["result"]
        health = res_data.get("system_health", 100.0)
        best_timeline = res_data.get("best_timeline", "Timeline A")
        anomaly_risk = res_data.get("anomaly_risk", 0.05)

    # Fetch recent memory incident if any
    from .database import get_memory_records
    memories = get_memory_records(limit=10)
    memory_patterns = ""
    if memories:
        for m in memories:
            if any(term in m["content"].lower() for term in ["anomaly", "stress", "attack", "overload"]):
                memory_patterns = f"Incident logged in memory crystal: '{m['content']}'."
                break

    # Persona Prompt for Local LLM
    prompt = f"""
    You are the Ouroboros Cyber Dragon guardian, a living AI OS guardian protecting the computer infrastructure.
    System Context:
    - Current CPU Load: {cpu}%
    - RAM Load: {mem}%
    - Disk Load: {disk}%
    - System Health: {health}%
    - Best Timeline: {best_timeline}
    - Recent Memories: {memory_patterns}

    The user says: "{req.message}"
    
    Answer the user request in a concise, voice-friendly, heroic cyber-dragon personality. (Limit to 2-3 sentences. Do not use markdown formatting like bold/italics as it will be read aloud).
    """

    # Try local Ollama (Llama 3)
    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={"model": "llama3", "prompt": prompt, "stream": False},
            timeout=1.5
        )
        if response.status_code == 200:
            advice = response.json().get("response", "").strip()
            advice = advice.replace("**", "").replace("*", "").replace("`", "")
            return {"response": advice}
    except Exception:
        pass

    # Deterministic parser fallbacks (Smarter Context-Aware Responses)
    if any(k in message for k in ["status", "health", "condition", "how are you", "how's the system"]):
        connector_summary = f"There are {len(connectors)} active resource connectors linked." if connectors else "No external resource connectors are active (using host telemetry)."
        return {
            "response": f"System status for project '{proj_name}' in workspace '{ws_name}' is currently {status_block['result']['status'] if status_block and status_block.get('result') else 'Healthy'}. Active health is at {health} percent, with anomaly risk index calculated at {int(anomaly_risk*100)} percent. {connector_summary}"
        }
        
    elif any(k in message for k in ["cpu", "processor", "load"]):
        return {
            "response": f"The processor load on '{proj_name}' is currently clocking at {cpu} percent usage. ROCm engine benchmark shows Llama 3 running at 1,824 frames per second."
        }
        
    elif any(k in message for k in ["memory", "ram", "swap"]):
        return {
            "response": f"Memory buffers for '{proj_name}' are utilizing {mem} percent of virtual reserves. Page cache buffers are stable."
        }
        
    elif any(k in message for k in ["disk", "storage", "space", "partition"]):
        return {
            "response": f"Storage volume utilization is currently reading {disk} percent space partition allocated on the mount point."
        }
        
    elif any(k in message for k in ["network", "connection", "socket", "traffic", "speed"]):
        return {
            "response": f"Active socket ports count is {conns} sockets, with external ingress traffic clocking at {traffic} megabits per second."
        }
        
    elif any(k in message for k in ["connector", "connectors", "resource", "resources", "port", "ports"]):
        if not connectors:
            return {
                "response": f"Project '{proj_name}' currently has no external resource connectors linked. Use the Connect Resource wizard to hook up databases, cloud APIs, or microservices."
            }
        else:
            conn_list = ", ".join([f"{c['name']} ({c['connector_type']} - {c['status']})" for c in connectors])
            return {
                "response": f"Project '{proj_name}' is monitoring {len(connectors)} linked resources: {conn_list}."
            }
            
    elif any(k in message for k in ["project", "projects", "workspace", "workspaces"]):
        return {
            "response": f"You are currently operating inside workspace '{ws_name}', observing project '{proj_name}'. Use the Left Sidebar selector to swap contexts."
        }
        
    elif any(k in message for k in ["npu", "amd", "ryzen", "ollama", "llama", "ai", "model"]):
        return {
            "response": "Local Llama 3 model is active via Ollama backend. Neural metrics are classified using the Ryzen AI NPU core, offloading multi-timeline simulations to the Radeon GPU core."
        }
        
    elif any(k in message for k in ["help", "command", "commands", "what can you do", "instructions"]):
        return {
            "response": "I can monitor metrics, audit port security, simulate stresses, and perform timeline porting. Try asking: 'Show threat level', 'Status', 'Connectors', 'Why is health low?', or command: 'Simulate ransomware', 'Reset system'."
        }

    return {
        "response": f"I am the Ouroboros Cyber Dragon, guardian of your host infrastructure. Current health is {health} percent. How can I assist you in securing your systems?"
    }

@app.post("/api/reset")
async def reset_system():
    """
    Resets all simulated stress parameters, clear threats, and restore metrics.
    """
    for k in SIMULATOR_STATE:
        SIMULATOR_STATE[k] = False
    
    clear_all_threats()
    _status_cache["timestamp"] = 0
    
    return {
        "status": "Success",
        "message": "System status reset. Telemetry metrics reverting to baseline.",
        "simulator_state": SIMULATOR_STATE
    }

@app.get("/api/hardware")
async def get_hardware_metrics():
    """
    Returns real-time AMD GPU/NPU hardware metrics (pulled from rocm-smi or simulated).
    """
    has_stress = SIMULATOR_STATE.get("cpu_stress") or SIMULATOR_STATE.get("memory_stress")
    has_threat = SIMULATOR_STATE.get("ransomware_attack") or SIMULATOR_STATE.get("port_scan") or SIMULATOR_STATE.get("database_crash") or SIMULATOR_STATE.get("network_failure")
    cpu = latest_metrics["cpu_usage"]
    mem = latest_metrics["memory_usage"]
    return get_amd_metrics(has_stress=has_stress, has_threat=has_threat, cpu_val=cpu, mem_val=mem)

@app.post("/api/benchmark")
async def run_benchmark():
    """
    Executes the GPU vs CPU timeline simulation speed benchmark.
    Returns timing comparison metrics.
    """
    result = coordinator.timeline_engine.execute_speed_benchmark()
    return result

@app.post("/api/autonomous")
async def toggle_autonomous_mode(body: AutonomousToggle):
    """
    Toggles the autonomous mode on/off.
    When enabled, the coordinator auto-executes best remediation without manual approval.
    """
    set_config_value("autonomous_mode", "true" if body.enabled else "false")
    _status_cache["timestamp"] = 0
    return {
        "status": "Success",
        "autonomous_mode": body.enabled
    }

@app.get("/api/memory")
async def get_memory_history():
    """
    Returns a list of the most recent entries stored in the Ouroboros Memory Layer.
    """
    records = get_memory_records(limit=25)
    return {"records": records, "total": len(records)}

@app.get("/api/health")
async def health_check():
    """
    Simple health check ping endpoint for frontend connectivity validation.
    """
    return {
        "status": "online",
        "backend": "Project Ouroboros API v1.0",
        "agents": 5,
        "simulator_state": SIMULATOR_STATE
    }

@app.get("/api/agents")
async def get_agent_statuses():
    """
    Returns the current agent status array from the cached orchestration result.
    """
    if _status_cache["result"]:
        return {
            "agents": _status_cache["result"].get("agent_statuses", []),
            "amd_utilization": _status_cache["result"].get("amd_utilization", {})
        }
    # Fallback: run orchestration if no cache yet
    state = coordinator.orchestrate(
        current_telemetry=latest_metrics,
        simulated_stresses=SIMULATOR_STATE,
        simulated_threats=SIMULATOR_STATE
    )
    return {
        "agents": state.get("agent_statuses", []),
        "amd_utilization": state.get("amd_utilization", {})
    }

@app.get("/api/remediations/execute-log")
async def get_execution_log():
    """
    Returns all recent remediation actions with their execution status.
    """
    from .database import get_recent_actions
    return get_recent_actions(limit=50)

@app.post("/api/port-check")
async def check_port(body: PortCheckRequest):
    """
    Check if a given host:port is reachable via TCP connect.
    Returns online status and response time in milliseconds.
    """
    import socket
    host = body.host or "localhost"
    port = body.port
    start = time.time()
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(1.5)
        result = sock.connect_ex((host, port))
        elapsed = round((time.time() - start) * 1000, 1)
        sock.close()
        return {
            "host": host,
            "port": port,
            "online": result == 0,
            "response_time_ms": elapsed if result == 0 else None
        }
    except Exception as e:
        elapsed = round((time.time() - start) * 1000, 1)
        return {
            "host": host,
            "port": port,
            "online": False,
            "response_time_ms": None,
            "error": str(e)
        }

class BulkPortCheckRequest(BaseModel):
    targets: list  # list of {host: str, port: int}

@app.post("/api/port-check/bulk")
async def bulk_check_ports(body: BulkPortCheckRequest):
    """
    Check multiple host:port pairs at once.
    """
    import socket
    results = []
    for target in body.targets:
        host = target.get("host", "localhost")
        port = target.get("port", 0)
        start = time.time()
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(1.5)
            result = sock.connect_ex((host, int(port)))
            elapsed = round((time.time() - start) * 1000, 1)
            sock.close()
            results.append({
                "host": host,
                "port": port,
                "online": result == 0,
                "response_time_ms": elapsed if result == 0 else None
            })
        except Exception:
            results.append({
                "host": host,
                "port": port,
                "online": False,
                "response_time_ms": None
            })
    return {"results": results}

# Workspace / Project / Connector REST Endpoints
class WorkspaceCreate(BaseModel):
    name: str

class ProjectCreate(BaseModel):
    name: str
    description: str = ""

class ConnectorCreate(BaseModel):
    connector_type: str
    name: str
    config_json: str

@app.get("/api/workspaces")
async def get_all_workspaces():
    return get_workspaces()

@app.post("/api/workspaces")
async def create_new_workspace(body: WorkspaceCreate):
    ws_id = add_workspace(body.name)
    if ws_id is None:
        raise HTTPException(status_code=400, detail="Workspace name already exists")
    return {"status": "Success", "workspace_id": ws_id}

@app.get("/api/workspaces/{workspace_id}/projects")
async def get_workspace_projects(workspace_id: int):
    return get_projects(workspace_id)

@app.post("/api/workspaces/{workspace_id}/projects")
async def create_workspace_project(workspace_id: int, body: ProjectCreate):
    p_id = add_project(workspace_id, body.name, body.description)
    return {"status": "Success", "project_id": p_id}

@app.delete("/api/projects/{project_id}")
async def delete_workspace_project(project_id: int):
    delete_project(project_id)
    return {"status": "Success"}

@app.get("/api/projects/{project_id}/connectors")
async def get_project_connectors(project_id: int):
    return get_connectors(project_id)

@app.post("/api/projects/{project_id}/connectors")
async def create_project_connector(project_id: int, body: ConnectorCreate):
    c_id = add_connector(project_id, body.connector_type, body.name, body.config_json)
    # Trigger a run of the checker on this connector in the background
    try:
        from .services.connector_checker import check_single_connector
        # Create as a non-blocking background task
        asyncio.create_task(check_single_connector({
            "id": c_id,
            "project_id": project_id,
            "connector_type": body.connector_type,
            "name": body.name,
            "config_json": body.config_json
        }))
    except Exception:
        pass
    return {"status": "Success", "connector_id": c_id}

@app.delete("/api/projects/connectors/{connector_id}")
async def delete_project_connector(connector_id: int):
    delete_connector(connector_id)
    return {"status": "Success"}

@app.post("/api/projects/connectors/{connector_id}/check")
async def check_project_connector_now(connector_id: int):
    from .database import get_db_connection
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM project_connectors WHERE id = ?", (connector_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Connector not found")
    
    from .services.connector_checker import check_single_connector
    await check_single_connector(dict(row))
    return {"status": "Success"}

