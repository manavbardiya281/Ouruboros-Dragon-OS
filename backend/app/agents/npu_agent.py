class NPUMonitorAgent:
    """
    Simulates a lightweight model running on the Ryzen AI NPU core.
    Responsible for immediate, low-latency background monitoring:
    - Anomaly Classification
    - Priority Detection
    - Threat Classification
    """
    def __init__(self):
        self.name = "Ryzen AI NPU Monitor"
        self.description = "Background telemetry classification running on local AMD NPU."

    def classify_anomaly(self, metrics, simulator_state=None):
        """
        Classifies incoming telemetry frames into anomaly classes.
        """
        cpu = metrics.get("cpu_usage", 0.0)
        mem = metrics.get("memory_usage", 0.0)
        conns = metrics.get("network_connections", 0)

        # Check simulator state overrides
        db_crash = False
        net_fail = False
        port_scan = False
        ransomware = False

        if simulator_state:
            db_crash = simulator_state.get("database_crash", False)
            net_fail = simulator_state.get("network_failure", False)
            port_scan = simulator_state.get("port_scan", False)
            ransomware = simulator_state.get("ransomware_attack", False)

        if ransomware or port_scan:
            return {
                "class": "Security Intrusion",
                "confidence": 0.94,
                "description": "Out-of-pattern process command or listening socket detected."
            }
        elif db_crash:
            return {
                "class": "Database Crash Anomaly",
                "confidence": 0.97,
                "description": "SQL driver transaction lockup and pool exhaustion detected."
            }
        elif net_fail:
            return {
                "class": "Network Routing Anomaly",
                "confidence": 0.95,
                "description": "High outbound packet loss and socket pool collapse detected."
            }
        elif cpu > 85.0 or mem > 85.0:
            return {
                "class": "Resource Starvation",
                "confidence": 0.89,
                "description": "Telemetry parameters exceed safe physical partition boundaries."
            }
        else:
            return {
                "class": "Nominal State",
                "confidence": 0.98,
                "description": "Systems running within baseline operating tolerances."
            }

    def detect_priority(self, metrics, simulator_state=None):
        """
        Calculates execution priority for remedial pipelines.
        Returns: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"
        """
        cpu = metrics.get("cpu_usage", 0.0)
        mem = metrics.get("memory_usage", 0.0)

        db_crash = False
        net_fail = False
        port_scan = False
        ransomware = False

        if simulator_state:
            db_crash = simulator_state.get("database_crash", False)
            net_fail = simulator_state.get("network_failure", False)
            port_scan = simulator_state.get("port_scan", False)
            ransomware = simulator_state.get("ransomware_attack", False)

        if ransomware or db_crash:
            return "CRITICAL"
        elif port_scan or net_fail or cpu > 90.0 or mem > 90.0:
            return "HIGH"
        elif cpu > 70.0 or mem > 70.0:
            return "MEDIUM"
        else:
            return "LOW"

    def classify_threat(self, threat_name):
        """
        Converts descriptive threat patterns into classified alerts.
        """
        if not threat_name:
            return "None"
            
        tn_lower = threat_name.lower()
        if "ransomware" in tn_lower:
            return "Cryptographic Ransomware / High Severity Executable"
        elif "port scan" in tn_lower:
            return "Inbound Network Reconnaissance Scan"
        elif "database" in tn_lower or "db" in tn_lower:
            return "Database Connection / Pool Deadlock"
        elif "network" in tn_lower or "socket" in tn_lower:
            return "TCP Socket / Bandwidth Exhaustion"
        else:
            return "Uncategorized Anomaly Trend"
