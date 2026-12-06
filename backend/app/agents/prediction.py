import statistics
from ..database import get_recent_telemetry

class PredictionAgent:
    def __init__(self):
        self.name = "Prediction Agent"
        self.description = "Forecasts potential hardware resource failures and performance bottlenecks."

    def analyze_trend(self, values):
        if len(values) < 5:
            return 0.0  # Not enough data for trending
        
        # Simple linear regression slope calculation to detect upward trends
        x = list(range(len(values)))
        mean_x = statistics.mean(x)
        mean_y = statistics.mean(values)
        
        numerator = sum((x[i] - mean_x) * (values[i] - mean_y) for i in range(len(values)))
        denominator = sum((x[i] - mean_x) ** 2 for i in range(len(values)))
        
        if denominator == 0:
            return 0.0
        return numerator / denominator

    def forecast(self, simulated_stresses=None):
        """
        Analyzes recent telemetry and forecasts potential failures.
        Returns a dictionary containing alert status, predictions, and recommendations.
        """
        telemetry_history = get_recent_telemetry(limit=15)
        
        if not telemetry_history:
            return {"status": "Healthy", "alerts": [], "predictions": {}}

        cpu_vals = [t["cpu_usage"] for t in telemetry_history]
        mem_vals = [t["memory_usage"] for t in telemetry_history]
        disk_vals = [t["disk_usage"] for t in telemetry_history]
        
        current_cpu = cpu_vals[-1]
        current_mem = mem_vals[-1]
        current_disk = disk_vals[-1]
        
        cpu_slope = self.analyze_trend(cpu_vals)
        mem_slope = self.analyze_trend(mem_vals)
        
        alerts = []
        predictions = {
            "cpu": {"current": current_cpu, "trend": "Rising" if cpu_slope > 0.5 else ("Falling" if cpu_slope < -0.5 else "Stable")},
            "memory": {"current": current_mem, "trend": "Rising" if mem_slope > 0.5 else ("Falling" if mem_slope < -0.5 else "Stable")},
            "disk": {"current": current_disk, "trend": "Stable"}
        }

        # Check for simulated stresses injected by the frontend
        cpu_stress = False
        mem_stress = False
        db_crash = False
        net_fail = False
        
        if simulated_stresses:
            if simulated_stresses.get("cpu_stress"):
                cpu_stress = True
            if simulated_stresses.get("memory_stress"):
                mem_stress = True
            if simulated_stresses.get("database_crash"):
                db_crash = True
            if simulated_stresses.get("network_failure"):
                net_fail = True

        # Check CPU limits
        if cpu_stress or current_cpu > 85.0:
            forecast_time_mins = max(1, int((95.0 - current_cpu) / (cpu_slope + 0.1))) if cpu_slope > 0 else 2
            severity = "Critical" if current_cpu > 92.0 or cpu_stress else "Warning"
            alerts.append({
                "component": "CPU",
                "severity": severity,
                "message": f"Potential CPU starvation. CPU is at {current_cpu:.1f}% with positive slope. Threat of exhaustion in {forecast_time_mins} minutes.",
                "details": f"Slope parameter: {cpu_slope:.2f}. Automated remediation recommended."
            })
            
        # Check Memory limits
        if mem_stress or current_mem > 85.0:
            forecast_time_mins = max(1, int((95.0 - current_mem) / (mem_slope + 0.1))) if mem_slope > 0 else 3
            severity = "Critical" if current_mem > 90.0 or mem_stress else "Warning"
            alerts.append({
                "component": "Memory",
                "severity": severity,
                "message": f"High memory pressure. Current swap and RAM usage is {current_mem:.1f}%. Out of Memory (OOM) killer trigger expected in {forecast_time_mins} minutes.",
                "details": f"Slope parameter: {mem_slope:.2f}. Cache purge recommended."
            })

        # Check Disk limits
        if current_disk > 90.0 or db_crash:
            alerts.append({
                "component": "Database",
                "severity": "Critical" if db_crash else "Warning",
                "message": f"{'SQL transaction pool deadlock detected. Database daemon unresponsive.' if db_crash else f'Storage volume reaching capacity. Disk is {current_disk:.1f}% occupied.'}",
                "details": "Database connection pool reset and zombie query cleanup required." if db_crash else "Temporary log rotation and file clearing suggested."
            })

        # Check Network failure
        if net_fail:
            alerts.append({
                "component": "Network",
                "severity": "Critical",
                "message": "Network adapter socket pool collapse detected. TCP connection loss rate exceeds 85%.",
                "details": "Restart virtual network interfaces and flush routing tables immediately."
            })

        status = "Healthy"
        if any(a["severity"] == "Critical" for a in alerts):
            status = "Critical"
        elif any(a["severity"] == "Warning" for a in alerts):
            status = "Warning"

        return {
            "status": status,
            "alerts": alerts,
            "predictions": predictions
        }
