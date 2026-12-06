import time
from .prediction import PredictionAgent
from .defense import DefenseAgent
from .timeline import TimelineEngine
from .optimization import OptimizationAgent
from .learning import LearningAgent
from .advisor_agent import AdvisorAgent
from .npu_agent import NPUMonitorAgent
from .chief_architect import ChiefArchitectAgent
from .memory import MemoryLayer
from ..database import (
    get_learning_stats,
    save_simulations,
    get_config_value,
    set_config_value,
    get_recent_actions
)
from ..services.amd_metrics import get_amd_metrics

class CoordinatorAgent:
    def __init__(self):
        self.name = "Coordinator Agent"
        self.description = "Orchestrates multi-agent pipelines and acts as central brain of the multi-timeline engine."
        
        # Instantiate child agents
        self.prediction_agent = PredictionAgent()
        self.defense_agent = DefenseAgent()
        self.timeline_engine = TimelineEngine()
        self.optimization_agent = OptimizationAgent()
        self.learning_agent = LearningAgent()
        self.advisor_agent = AdvisorAgent()
        self.npu_agent = NPUMonitorAgent()
        self.chief_architect = ChiefArchitectAgent()
        self.memory_layer = MemoryLayer()

    def calculate_health(self, telemetry, threat_status, alerts):
        """
        Calculates a real-time system health percentage score (0-100).
        """
        if not telemetry:
            return 100.0
        
        cpu = telemetry.get("cpu_usage", 0.0)
        mem = telemetry.get("memory_usage", 0.0)
        
        # Health starts at 100% and decays based on resource usage and security risks
        health = 100.0
        
        # CPU penalty
        if cpu > 80:
            health -= (cpu - 80) * 0.8
        elif cpu > 50:
            health -= (cpu - 50) * 0.2
            
        # Memory penalty
        if mem > 80:
            health -= (mem - 80) * 0.8
        elif mem > 60:
            health -= (mem - 60) * 0.2
            
        # Threat status penalty
        if threat_status == "Breached":
            health -= 45.0
        elif threat_status == "compromised":
            health -= 25.0
            
        # Active alerts count penalty
        health -= len(alerts) * 5.0
        
        return max(5.0, min(100.0, round(health, 1)))

    def orchestrate(self, current_telemetry, simulated_stresses=None, simulated_threats=None):
        """
        Orchestrates the entire agent reasoning loop:
        Telemetry -> NPU Classifier -> Prediction -> Defense -> Timeline Simulation -> Chief Architect -> Optimization -> Autonomous Mode.
        """
        # 1. Run NPU Monitor background tasks
        npu_anomaly = self.npu_agent.classify_anomaly(current_telemetry, simulated_stresses)
        npu_priority = self.npu_agent.detect_priority(current_telemetry, simulated_stresses)

        # 2. Run prediction forecasting
        prediction_results = self.prediction_agent.forecast(simulated_stresses)
        alerts = prediction_results["alerts"]
        pred_status = prediction_results["status"]

        # 3. Run cybersecurity scans passing current telemetry to IsolationForest
        defense_results = self.defense_agent.scan_system(current_telemetry, simulated_threats)
        threats = defense_results["threats"]
        threat_status = defense_results["status"]
        anomaly_risk = defense_results["anomaly_risk"]

        # 4. Calculate system health
        system_health = self.calculate_health(current_telemetry, threat_status, alerts)

        # Determine if we have system distress
        has_stress = len(alerts) > 0
        has_threat = len(threats) > 0
        
        # Extract stress type if applicable
        stress_type = None
        if has_stress:
            stress_type = alerts[0]["component"]

        # 5. Fetch the Learning Agent's current accuracy coefficient
        learning_stats = get_learning_stats()
        learning_coeff = learning_stats["accuracy_coefficient"]

        # 6. Generate future timelines
        timelines = self.timeline_engine.simulate_timelines(
            current_health=system_health,
            has_stress=has_stress,
            has_threat=has_threat,
            stress_type=stress_type,
            threat_name=threats[0]["name"] if has_threat else None,
            learning_coefficient=learning_coeff
        )
        
        # Save generated simulations in db
        save_simulations(timelines)

        # 7. Chief Architect LLM Decision synthesis
        chief_decision = self.chief_architect.formulate_decision(
            metrics=current_telemetry,
            threats=threats,
            alerts=alerts,
            timelines=timelines,
            learning_coefficient=learning_coeff
        )
        best_timeline_name = chief_decision.get("best_timeline", "Timeline C: Aggressive Remediation")
        success_rate = chief_decision.get("success_rate", 95)
        decision_reasoning = chief_decision.get("reasoning", "")

        # Match selected timeline dictionary
        best_timeline_dict = next((t for t in timelines if t["timeline_name"] == best_timeline_name), timelines[-1])

        # 8. Generate action recommendations
        recommended_actions = self.optimization_agent.generate_recommendations(
            best_timeline=best_timeline_dict,
            has_stress=has_stress,
            has_threat=has_threat,
            stress_type=stress_type
        )

        # 9. Autonomous Mode Auto-Execution Loop
        autonomous_active = get_config_value("autonomous_mode", "false") == "true"
        if autonomous_active and len(recommended_actions) > 0:
            for action in list(recommended_actions):
                # Auto-run the remediation command immediately
                exec_res = self.optimization_agent.execute_remediation(
                    action_id=action["id"],
                    command=action["command"],
                    global_simulators=simulated_stresses
                )
                
                # Feedback loop update
                self.learning_agent.evaluate_remediation(
                    action_id=action["id"],
                    success=exec_res["success"],
                    pre_health=system_health,
                    post_health=98.0
                )
                
                # Store in Memory Layer
                self.memory_layer.store_memory(
                    category="Autonomous Action",
                    content=f"Engine resolved {npu_anomaly['class']} using {action['command']}. Success: {exec_res['success']}.",
                    metadata={
                        "action_type": action["action_type"],
                        "command": action["command"],
                        "pre_health": system_health,
                        "post_health": 98.0,
                        "reasoning": decision_reasoning
                    }
                )
                
                # Modify local status so UI reflects execution
                action["status"] = "Executed"
                action["description"] = f"[AUTONOMOUS EXECUTED] {action['description']}"

        # 10. Query LLM advisor (deterministic or Ollama fallback)
        cpu_val = current_telemetry.get("cpu_usage", 15.0)
        mem_val = current_telemetry.get("memory_usage", 45.0)
        disk_val = current_telemetry.get("disk_usage", 50.0)
        advisor_advice = self.advisor_agent.get_recommendations(
            cpu=cpu_val,
            mem=mem_val,
            disk=disk_val,
            threats=threats,
            anomaly_risk=anomaly_risk
        )

        # Assemble global engine status
        status = "Healthy"
        if threat_status in ["Breached", "compromised"]:
            status = "Breached" if threat_status == "Breached" else "Warning"
        elif pred_status in ["Critical", "Warning"]:
            status = "Critical" if pred_status == "Critical" else "Warning"

        # 11. Compile Agent Activity Status (incorporates NPU and Chief Architect)
        agent_statuses = [
            {
                "name": "Coordinator Agent", 
                "status": "Active", 
                "activity": "Orchestrating agent workflows & merging multi-timeline scopes"
            },
            {
                "name": "Ryzen AI NPU Agent",
                "status": "Running",
                "activity": f"Anomaly: {npu_anomaly['class']} ({int(npu_anomaly['confidence']*100)}%) | Priority: {npu_priority}"
            },
            {
                "name": "Prediction Agent", 
                "status": "Running" if has_stress else "Active", 
                "activity": "Monitoring telemetry trends & forecasting exhaustion parameters"
            },
            {
                "name": "Defense Agent", 
                "status": "Running" if has_threat else "Active", 
                "activity": "Auditing socket ports & fitting IsolationForest ML outlier arrays"
            },
            {
                "name": "Optimization Agent", 
                "status": "Active" if len(recommended_actions) > 0 else "Idle", 
                "activity": f"Preparing remediations | Mode: {'AUTONOMOUS' if autonomous_active else 'MANUAL'}"
            },
            {
                "name": "AI Chief Architect",
                "status": "Active" if (has_stress or has_threat) else "Idle",
                "activity": f"Decision: {best_timeline_name} (Conf: {success_rate}%)"
            },
            {
                "name": "Advisor Agent", 
                "status": "Active" if (has_stress or has_threat) else "Idle", 
                "activity": "Formulating LLM mitigation advisory via local Ollama core"
            }
        ]

        # 12. Compile Real/Simulated AMD Resource Utilization
        amd_utilization = get_amd_metrics(has_stress, has_threat, cpu_val, mem_val)

        return {
            "timestamp": time.time(),
            "status": status,
            "system_health": system_health,
            "telemetry": current_telemetry,
            "alerts": alerts,
            "threats": threats,
            "timelines": timelines,
            "best_timeline": best_timeline_name,
            "success_rate": success_rate,
            "explainability": best_timeline_dict.get("explainability", {}),
            "recommended_actions": recommended_actions,
            "learning_stats": learning_stats,
            "anomaly_risk": anomaly_risk,
            "advisor_advice": advisor_advice,
            "agent_statuses": agent_statuses,
            "amd_utilization": amd_utilization,
            "autonomous_mode": autonomous_active
        }
