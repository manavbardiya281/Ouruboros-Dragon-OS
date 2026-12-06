import psutil
from ..database import add_threat, get_active_threats, get_recent_telemetry

# Gracefully import scikit-learn to handle environments where it might compile slowly
try:
    from sklearn.ensemble import IsolationForest
    import numpy as np
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False

class DefenseAgent:
    def __init__(self):
        self.name = "Defense Agent"
        self.description = "Identifies cybersecurity anomalies, unauthorized ports, rogue processes, and malware threats using machine learning."
        self.suspicious_ports = {4444, 1337, 31337, 6667, 9999}
        self.suspicious_process_keywords = {"ransomware_sim", "malware_sim", "miner", "exploit", "backdoor", "trojan"}

    def run_ml_anomaly_detection(self, current_metrics):
        """
        Runs an IsolationForest model on recent telemetry history to determine if
        the current system metrics are anomalous.
        """
        if not SKLEARN_AVAILABLE:
            # Fallback if scikit-learn is missing (heuristic-based risk score)
            cpu = current_metrics.get("cpu_usage", 0)
            mem = current_metrics.get("memory_usage", 0)
            conns = current_metrics.get("network_connections", 0)
            
            risk = 0.05
            if cpu > 80: risk += 0.3
            if mem > 80: risk += 0.2
            if conns > 200: risk += 0.35
            return min(0.99, risk)

        try:
            # 1. Fetch recent telemetry records to train our model
            history = get_recent_telemetry(limit=30)
            if len(history) < 10:
                # Seed with basic dummy data if history is too sparse to train
                data = [
                    [15, 45, 50, 10], [18, 44, 50, 12], [14, 46, 50, 11],
                    [22, 45, 50, 15], [12, 42, 50, 9], [17, 43, 50, 12],
                    [16, 45, 50, 11], [19, 44, 50, 13], [13, 46, 50, 10],
                    [25, 48, 50, 14]
                ]
            else:
                data = [[h["cpu_usage"], h["memory_usage"], h["disk_usage"], h["network_connections"]] for h in history]

            X = np.array(data)
            
            # 2. Fit IsolationForest (contamination set to 0.1 for outliers)
            clf = IsolationForest(contamination=0.1, random_state=42)
            clf.fit(X)
            
            # 3. Score current sample
            current_sample = np.array([[
                current_metrics.get("cpu_usage", 15.0),
                current_metrics.get("memory_usage", 45.0),
                current_metrics.get("disk_usage", 50.0),
                current_metrics.get("network_connections", 12.0)
            ]])
            
            prediction = clf.predict(current_sample) # 1 = normal, -1 = outlier
            decision_score = clf.decision_function(current_sample)[0] # negative values are more anomalous
            
            # Map decision score to risk percentage (0 to 1)
            # Typically decision scores range from -0.5 (very anomalous) to 0.1 (normal)
            risk = 0.1
            if prediction[0] == -1:
                # Outlier detected
                risk = min(0.98, 0.5 + abs(decision_score) * 2.0)
            else:
                # Normal state
                risk = max(0.02, 0.1 - decision_score)
                
            return round(float(risk), 2)
            
        except Exception:
            return 0.15

    def scan_system(self, current_metrics, simulated_threats=None):
        """
        Scans listening ports and running processes.
        Integrates simulated threats from the injector tool.
        """
        active_db_threats = get_active_threats()
        detected_threats = []
        
        # Check simulated threats
        ransomware_active = False
        port_scan_active = False
        
        if simulated_threats:
            if simulated_threats.get("ransomware_attack"):
                ransomware_active = True
            if simulated_threats.get("port_scan"):
                port_scan_active = True

        # 1. Check for suspicious processes
        process_list = []
        try:
            for proc in psutil.process_iter(['pid', 'name', 'exe', 'cmdline']):
                try:
                    name_lower = proc.info['name'].lower() if proc.info['name'] else ""
                    cmdline_str = " ".join(proc.info['cmdline']).lower() if proc.info['cmdline'] else ""
                    
                    if any(keyword in name_lower or keyword in cmdline_str for keyword in self.suspicious_process_keywords):
                        process_list.append({
                            "pid": proc.info['pid'],
                            "name": proc.info['name'],
                            "cmdline": proc.info['cmdline']
                        })
                except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
                    pass
        except Exception:
            pass

        # 2. Check for suspicious listening ports
        open_ports = []
        try:
            for conn in psutil.net_connections(kind='inet'):
                if conn.status == 'LISTEN' and conn.laddr:
                    port = conn.laddr.port
                    if port in self.suspicious_ports:
                        open_ports.append(port)
        except Exception:
            pass

        # 3. Log threats to DB & state
        if ransomware_active or len(process_list) > 0:
            proc_name = process_list[0]['name'] if process_list else "ransomware_sim.exe"
            pid_val = process_list[0]['pid'] if process_list else 1042
            
            already_logged = any("Ransomware" in t["name"] for t in active_db_threats)
            if not already_logged:
                add_threat(
                    severity="Critical",
                    name="Ransomware Intrusion Attempt",
                    description=f"Rogue task '{proc_name}' (PID: {pid_val}) flagged by AI heuristics. Initiating file system shielding.",
                    status="Active"
                )
            detected_threats.append({
                "severity": "Critical",
                "name": "Ransomware Intrusion Attempt",
                "description": f"Rogue task '{proc_name}' (PID: {pid_val}) flagged by AI heuristics. Initiating file system shielding."
            })

        if port_scan_active or len(open_ports) > 0:
            port_val = open_ports[0] if open_ports else 1337
            already_logged = any("Port Scan" in t["name"] or "Open Listening" in t["name"] for t in active_db_threats)
            if not already_logged:
                add_threat(
                    severity="Warning",
                    name="Port Scan & External Socket Intrusion",
                    description=f"Active scan identified unauthorized listening socket on target port {port_val}.",
                    status="Active"
                )
            detected_threats.append({
                "severity": "Warning",
                "name": "Port Scan & External Socket Intrusion",
                "description": f"Active scan identified unauthorized listening socket on target port {port_val}."
            })

        # Calculate Machine Learning anomaly rating
        anomaly_risk = self.run_ml_anomaly_detection(current_metrics)
        
        # Override risk higher if threat or simulated attack is active
        if ransomware_active or port_scan_active or len(detected_threats) > 0:
            anomaly_risk = max(0.87, anomaly_risk)

        status = "Secure"
        if any(t["severity"] == "Critical" for t in detected_threats):
            status = "Breached"
        elif any(t["severity"] == "Warning" for t in detected_threats):
            status = "compromised"

        return {
            "status": status,
            "threats": detected_threats,
            "anomaly_risk": anomaly_risk
        }
