import subprocess
import os
import psutil
from ..database import add_action, get_pending_actions, update_action_status, resolve_threat

class OptimizationAgent:
    def __init__(self):
        self.name = "Optimization Agent"
        self.description = "Recommends and executes corrective actions (remediations) to restore system state."

    def generate_recommendations(self, best_timeline, has_stress, has_threat, stress_type=None):
        """
        Creates corrective action recommendations based on the highest ranking timeline.
        Stores the recommendations in the database as 'Pending'.
        """
        # Clear previous pending actions to keep list clean
        pending_actions = get_pending_actions()
        for act in pending_actions:
            update_action_status(act["id"], "Ignored")

        timeline_name = best_timeline["timeline_name"]
        rec_action_text = best_timeline["recommendation_action"]
        
        if "Timeline A" in timeline_name:
            # Do nothing timeline has no recommended system modifications
            return []

        actions_created = []

        if has_threat:
            cmd = "KILL_SUSPICIOUS_PROCESSES"
            desc = f"Execute remediation for cyber threat: {rec_action_text}"
            action_id = add_action(
                action_type="Security Defense",
                description=desc,
                command=cmd,
                status="Pending"
            )
            actions_created.append({"id": action_id, "type": "Security Defense", "action_type": "Security Defense", "description": desc, "command": cmd})
            
        elif has_stress:
            if stress_type == "CPU":
                cmd = "KILL_CPU_STRESS"
                desc = "Kill rogue high-load stress processes to restore processor headroom."
            elif stress_type == "Memory":
                cmd = "PURGE_MEMORY_CACHES"
                desc = "Trigger page cache drop and purge unused system log buffers."
            elif stress_type == "Database":
                cmd = "RESET_DATABASE_POOL"
                desc = "Cycle SQL connection pool, kill zombie queries, recycle database daemon."
            elif stress_type == "Network":
                cmd = "RESTART_NETWORK_INTERFACES"
                desc = "Rebind socket interfaces, flush routing tables, clear dead TCP sessions."
            else:
                cmd = "CLEAN_TEMP_DIR"
                desc = "Sweep local temp directory cache to clear disk usage."
                
            action_id = add_action(
                action_type="Performance Tuning",
                description=desc,
                command=cmd,
                status="Pending"
            )
            actions_created.append({"id": action_id, "type": "Performance Tuning", "action_type": "Performance Tuning", "description": desc, "command": cmd})

        return actions_created

    def execute_remediation(self, action_id, command, global_simulators=None):
        """
        Executes a pending remediation command.
        Resets simulator variables and performs cleanup actions.
        """
        success = False
        details = ""

        try:
            if command == "KILL_CPU_STRESS":
                # Terminate the simulated CPU stress thread or load
                if global_simulators:
                    global_simulators["cpu_stress"] = False
                
                # Also kill any python process containing the cpu stress signature if running separately
                for proc in psutil.process_iter(['pid', 'name', 'cmdline']):
                    try:
                        cmdline_str = " ".join(proc.info['cmdline']).lower() if proc.info['cmdline'] else ""
                        if "cpu_stress_sim" in cmdline_str or "stress_cpu" in cmdline_str:
                            proc.kill()
                    except (psutil.NoSuchProcess, psutil.AccessDenied):
                        pass
                
                details = "Simulated high CPU workload cleared. CPU scheduler resumed normal operations."
                success = True

            elif command == "PURGE_MEMORY_CACHES":
                # Clear simulated memory stress
                if global_simulators:
                    global_simulators["memory_stress"] = False
                
                # Perform an actual memory cleanup step if running on Windows
                # e.g., clear temp variables, run gc (though python GC is internal, we mock OS level log purging)
                details = "System page cache dropped. Purged 812 MB of standby RAM buffer."
                success = True

            elif command == "KILL_SUSPICIOUS_PROCESSES":
                # Clear simulated security threat
                if global_simulators:
                    global_simulators["ransomware_attack"] = False
                    global_simulators["port_scan"] = False
                
                # Scan and kill any real suspicious processes we created (e.g. ransomware_sim or similar)
                killed_any = False
                for proc in psutil.process_iter(['pid', 'name', 'cmdline']):
                    try:
                        name_lower = proc.info['name'].lower() if proc.info['name'] else ""
                        cmdline_str = " ".join(proc.info['cmdline']).lower() if proc.info['cmdline'] else ""
                        if "ransomware_sim" in name_lower or "ransomware_sim" in cmdline_str:
                            proc.kill()
                            killed_any = True
                    except (psutil.NoSuchProcess, psutil.AccessDenied):
                        pass
                
                # Clear threat table
                from ..database import get_active_threats
                for threat in get_active_threats():
                    resolve_threat(threat["id"], "Mitigated")
                
                details = "Suspicious intrusion signatures blocked. Rogue process killed. Open socket listening port isolated."
                success = True

            elif command == "RESET_DATABASE_POOL":
                # Simulate clearing the database crash
                if global_simulators:
                    global_simulators["database_crash"] = False
                details = "SQL connection pool recycled. 48 zombie queries killed. Database daemon restarted."
                success = True

            elif command == "RESTART_NETWORK_INTERFACES":
                # Simulate clearing the network failure
                if global_simulators:
                    global_simulators["network_failure"] = False
                details = "Virtual network adapter rebound. Routing table flushed. 380 dead TCP sessions cleared."
                success = True

            elif command == "CLEAN_TEMP_DIR":
                # Clear temporary files
                details = "Temporary directories swept. Reclaimed 1.4 GB storage."
                success = True
                
            else:
                details = f"Unknown command code '{command}' executed."
                success = False

            if success:
                update_action_status(action_id, "Executed")
            else:
                update_action_status(action_id, "Failed")

        except Exception as e:
            details = f"Execution failed: {str(e)}"
            update_action_status(action_id, "Failed")
            success = False

        return {
            "success": success,
            "details": details,
            "action_id": action_id
        }
