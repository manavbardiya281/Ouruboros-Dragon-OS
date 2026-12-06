import requests
import json

class AdvisorAgent:
    def __init__(self):
        self.name = "Advisor Agent"
        self.description = "Queries local LLMs (Ollama Llama 3) to recommend mitigation strategies for hardware stress and cybersecurity breaches."
        self.ollama_url = "http://localhost:11434/api/generate"
        self.model_name = "llama3"

    def get_recommendations(self, cpu, mem, disk, threats, anomaly_risk):
        """
        Queries Ollama for advice or uses deterministic templates if Ollama is offline.
        """
        has_issue = cpu > 80 or mem > 80 or len(threats) > 0 or anomaly_risk > 0.4
        
        if not has_issue:
            return "System performance within optimal thresholds. No advisory recommendations necessary."

        # Compile status description for LLM
        prompt = f"""
        [SYSTEM MONITOR STATUS]
        - CPU Load: {cpu}%
        - Memory Usage: {mem}%
        - Disk Space occupied: {disk}%
        - AI Anomaly Risk Index: {int(anomaly_risk * 100)}%
        - Active Threat Log: {json.dumps(threats)}
        
        As a cybersecurity and system optimization expert, recommend exactly three specific command-line or administrative remediation actions to resolve these bottlenecks/threats. Format the output as a brief, clean list of actionable items.
        """

        try:
            # Attempt to call local Ollama endpoint (non-blocking, short timeout)
            response = requests.post(
                self.ollama_url,
                json={"model": self.model_name, "prompt": prompt, "stream": False},
                timeout=1.5
            )
            if response.status_code == 200:
                result_json = response.json()
                advice = result_json.get("response", "").strip()
                if advice:
                    return f"[Ollama Llama 3 Advisor]:\n{advice}"
        except Exception:
            # Safe fallback if Ollama is not installed or running
            pass

        # Deterministic advisory response matching current system flags
        advice_steps = []
        if len(threats) > 0:
            advice_steps.append("1. ISOLATE: Run PowerShell command 'Stop-Process -Id <PID>' to kill the suspicious encryption task.")
            advice_steps.append("2. SECURE: Execute firewall port block 'netsh advfirewall firewall add rule name=\"BlockRAT\" dir=in action=block protocol=TCP localport=1337' to close target listening sockets.")
            advice_steps.append("3. AUDIT: Trigger index recovery script to revert file system locks in user home directories.")
        elif cpu > 80:
            advice_steps.append("1. THROTTLE: Restrict non-essential task affinities to a single core using PowerShell 'cmd.exe /c start /affinity 1 <process>' commands.")
            advice_steps.append("2. TERMINATE: Close the telemetry stress injector thread to release CPU execution queues.")
            advice_steps.append("3. COMPACT: Compress server metrics history database buffer to minimize system thread lockups.")
        elif mem > 80:
            advice_steps.append("1. FLUSH: Release OS standby memory list and purge cached RAM pages.")
            advice_steps.append("2. COMPACT: Purge the SQLite time-series data log buffers to release RAM.")
            advice_steps.append("3. RESTART: Cycle secondary system widgets and background UI processes.")
        else:
            advice_steps.append("1. GC: Perform garbage collection run to cycle idle backend memory.")
            advice_steps.append("2. PURGE: Delete local temp directories to restore storage volume overhead.")
            advice_steps.append("3. MONITOR: Reset system simulation variables to restore telemetry baseline.")

        return "\n".join(advice_steps)
