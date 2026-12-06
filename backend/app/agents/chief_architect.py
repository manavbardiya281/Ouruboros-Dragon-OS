import requests
import json

class ChiefArchitectAgent:
    """
    Chief Architect LLM Decision Engine.
    Reads current metrics, active threats, predictions, and timeline scores.
    Queries local LLM (Ollama) or falls back to a deterministic model
    to make the final system decision, returning explanation metrics.
    """
    def __init__(self):
        self.name = "AI Chief Architect"
        self.description = "Synthesizes multi-agent forecasts and threat indexes to execute final timeline selections."
        self.ollama_url = "http://localhost:11434/api/generate"
        self.model_name = "llama3"  # or qwen3

    def formulate_decision(self, metrics, threats, alerts, timelines, learning_coefficient=0.85):
        """
        Gathers system inputs and returns a structured decision block containing:
        - best_timeline
        - success_rate
        - reasoning
        """
        cpu = metrics.get("cpu_usage", 15.0)
        mem = metrics.get("memory_usage", 45.0)
        disk = metrics.get("disk_usage", 50.0)
        
        has_threat = len(threats) > 0
        has_stress = len(alerts) > 0

        # Construct prompt for local LLM
        prompt = f"""
        [OUROBOROS AI CHIEF ARCHITECT CONTEXT]
        - CPU Load: {cpu}%
        - RAM Load: {mem}%
        - Disk Load: {disk}%
        - Threats Active: {json.dumps(threats)}
        - Alert Flags: {json.dumps(alerts)}
        - Simulated Timelines: {json.dumps(timelines)}
        - Learning Agent Accuracy Coefficient: {learning_coefficient:.4f}

        TASK: Analyze these timelines and choose the optimal timeline (e.g. "Timeline A", "Timeline B", or "Timeline C").
        Determine a recovery success rate percentage (0 to 100).
        Suggest remediation summary.
        
        You must output ONLY valid JSON in this exact structure:
        {{
          "best_timeline": "Timeline name chosen",
          "success_rate": 95,
          "reasoning": "Reason for selection"
        }}
        Do not output any introductory or explanatory text. Renders only the raw JSON.
        """

        try:
            # Query local Ollama
            response = requests.post(
                self.ollama_url,
                json={"model": self.model_name, "prompt": prompt, "stream": False},
                timeout=1.5
            )
            if response.status_code == 200:
                result_json = response.json()
                advice_str = result_json.get("response", "").strip()
                # Parse JSON block
                # Locate first '{' and last '}' to strip markdown formatting
                start = advice_str.find('{')
                end = advice_str.rfind('}') + 1
                if start != -1 and end != -1:
                    decision_data = json.loads(advice_str[start:end])
                    return decision_data
        except Exception:
            # Graceful fallback to deterministic modeling if LLM is offline
            pass

        # Deterministic selector matching actual engine scenarios
        best_tl = "Timeline A: Status Quo (Do Nothing)"
        success = 100
        reason = "System resources and security indexes remain within standard nominal thresholds. No remediation required."

        # Scenario recognition
        db_crash_active = any("database" in a.get("component", "").lower() or "database" in a.get("message", "").lower() for a in alerts)
        net_fail_active = any("network" in a.get("component", "").lower() or "network" in a.get("message", "").lower() for a in alerts)
        cpu_active = any(a.get("component") == "CPU" for a in alerts)
        mem_active = any(a.get("component") == "Memory" for a in alerts)

        if has_threat:
            best_tl = "Timeline C: Aggressive Remediation"
            success = int(90.0 + (learning_coefficient - 0.8) * 20.0)
            success = max(70, min(99, success))
            threat_desc = threats[0].get("name", "Cyber Attack")
            reason = f"Isolating the active intrusion pattern ({threat_desc}) and closing compromised sockets immediately drops threat levels, restoring system security to 100% while limiting network propagation."
        elif db_crash_active:
            best_tl = "Timeline C: Aggressive Remediation"
            success = int(95.0 + (learning_coefficient - 0.8) * 10.0)
            success = max(80, min(99, success))
            reason = "Cycling inactive database connection pools and clearing zombie queries immediately recovers transaction performance and releases table locks."
        elif net_fail_active:
            best_tl = "Timeline C: Aggressive Remediation"
            success = int(92.0 + (learning_coefficient - 0.8) * 15.0)
            success = max(75, min(99, success))
            reason = "Re-binding active sockets, cycling local adapters, and clearing routing tables flushes dead network sessions to restore baseline transfer rate."
        elif cpu_active:
            best_tl = "Timeline C: Aggressive Remediation"
            success = int(96.0 + (learning_coefficient - 0.8) * 10.0)
            success = max(85, min(99, success))
            reason = "Terminating the high-load CPU stress injector thread releases waiting task queues, returning scheduler execution lines to baseline capacity."
        elif mem_active:
            best_tl = "Timeline C: Aggressive Remediation"
            success = int(94.0 + (learning_coefficient - 0.8) * 10.0)
            success = max(80, min(99, success))
            reason = "Executing cache purge drop routines releases inactive memory pages and standby RAM logs, pre-empting OS Out-of-Memory (OOM) killer thresholds."
        elif has_stress:
            best_tl = "Timeline B: Conservative Mitigation"
            success = 85
            reason = "Throttling system process affinities limits degradation and stabilizes resources, though execution latency remains slightly elevated."

        return {
            "best_timeline": best_tl,
            "success_rate": success,
            "reasoning": reason
        }
