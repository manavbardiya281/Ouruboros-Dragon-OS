import urllib.request
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def make_request(method, path, data=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    req_data = json.dumps(data).encode("utf-8") if data is not None else None
    
    print(f"[{method}] Sending request to {url}...")
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    try:
        # Add a 5 second timeout to prevent hanging
        with urllib.request.urlopen(req, timeout=5) as response:
            res_body = response.read().decode("utf-8")
            print(f"[{method}] Response received ({len(res_body)} bytes)")
            return json.loads(res_body)
    except urllib.error.HTTPError as e:
        print(f"HTTP Error {e.code}: {e.read().decode('utf-8')}")
        raise e
    except Exception as e:
        print(f"Error on {method} {url}: {e}")
        raise e

def run_tests():
    print("--- 1. Pinging Health Endpoint ---")
    health = make_request("GET", "/api/health")
    print(f"Health Status: {health['status']}, Backend: {health['backend']}")
    assert health["status"] == "online"

    print("\n--- 2. Getting Baseline System Status ---")
    status = make_request("GET", "/api/status")
    print(f"System Health: {status['system_health']}%")
    print(f"Active Alerts: {status['alerts']}")
    print(f"Active Threats: {status['threats']}")
    print(f"Learning Coeff: {status['learning_stats']['accuracy_coefficient']}")
    
    # Reset system to start fresh
    print("\n--- Resetting system ---")
    make_request("POST", "/api/reset")
    
    # ----------------------------------------------------
    # TEST 1: CPU Overload Demo
    # ----------------------------------------------------
    print("\n--- 3. Testing DEMO 1: CPU Overload Anomaly ---")
    # Trigger CPU stress
    simulate_res = make_request("POST", "/api/simulate", {"stress_type": "cpu", "enable": True})
    print(f"Simulated CPU Stress Enabled: {simulate_res['simulator_state']['cpu_stress']}")
    
    # Wait for telemetry to update and poll status
    print("Waiting 3 seconds for uvicorn metric collect + status cache invalidation...")
    time.sleep(3.2)
    
    status = make_request("GET", "/api/status")
    print(f"System Health after CPU stress: {status['system_health']}% (Expected: lower)")
    print(f"Alerts: {status['alerts']}")
    print(f"Recommended Actions: {status['recommended_actions']}")
    
    assert len(status["recommended_actions"]) > 0, "No recommendations generated for CPU stress!"
    action = status["recommended_actions"][0]
    assert action["command"] == "KILL_CPU_STRESS", f"Expected command KILL_CPU_STRESS, got {action['command']}"
    # Verify both type and action_type are present
    assert "type" in action and "action_type" in action, "Action dictionary keys are missing type/action_type"
    print(f"Staged Action ID: {action['id']}, Command: {action['command']}, Action Type: {action['action_type']}")
    
    # Execute remediation
    remediate_res = make_request("POST", "/api/remediate", {"action_id": action["id"], "command": action["command"]})
    print(f"Remediation Execution result: {remediate_res}")
    assert remediate_res["success"] is True
    
    # Submit reinforcement learning feedback
    print("Submitting Success feedback to Learning Agent...")
    feedback_res = make_request("POST", "/api/feedback", {
        "action_id": action["id"],
        "success": True,
        "pre_health": status["system_health"],
        "post_health": 98.0
    })
    print(f"Feedback Response: {feedback_res}")
    assert "new_coefficient" in feedback_res
    
    # Verify recovery
    print("Waiting 3 seconds for metrics to settle...")
    time.sleep(3.2)
    status_post = make_request("GET", "/api/status")
    print(f"Post-Remediation Health: {status_post['system_health']}%")
    print(f"Alerts post-remediation: {status_post['alerts']}")
    assert status_post["system_health"] > status["system_health"], "Health did not improve after remediation!"
    assert len(status_post["alerts"]) == 0, "Alerts should be cleared!"

    # ----------------------------------------------------
    # TEST 2: Port Scan Threat Demo
    # ----------------------------------------------------
    print("\n--- 4. Testing DEMO 2: Port Scan Cyber Threat ---")
    # Trigger Port Scan
    simulate_res = make_request("POST", "/api/simulate", {"stress_type": "port_scan", "enable": True})
    print(f"Simulated Port Scan Enabled: {simulate_res['simulator_state']['port_scan']}")
    
    # Wait for uvicorn metric collect + cache invalidate
    print("Waiting 3 seconds...")
    time.sleep(3.2)
    
    status = make_request("GET", "/api/status")
    print(f"System Health after Port Scan: {status['system_health']}%")
    print(f"Active Threats: {status['threats']}")
    print(f"Recommended Actions: {status['recommended_actions']}")
    
    assert len(status["recommended_actions"]) > 0, "No recommendations generated for security threat!"
    action = status["recommended_actions"][0]
    assert action["command"] == "KILL_SUSPICIOUS_PROCESSES", f"Expected command KILL_SUSPICIOUS_PROCESSES, got {action['command']}"
    print(f"Staged Action ID: {action['id']}, Command: {action['command']}, Action Type: {action['action_type']}")
    
    # Execute remediation
    remediate_res = make_request("POST", "/api/remediate", {"action_id": action["id"], "command": action["command"]})
    print(f"Remediation Execution result: {remediate_res}")
    assert remediate_res["success"] is True
    
    # Submit reinforcement feedback
    feedback_res = make_request("POST", "/api/feedback", {
        "action_id": action["id"],
        "success": True,
        "pre_health": status["system_health"],
        "post_health": 100.0
    })
    print(f"Feedback Response: {feedback_res}")
    
    # Verify recovery
    print("Waiting 3 seconds...")
    time.sleep(3.2)
    status_post = make_request("GET", "/api/status")
    print(f"Post-Remediation Health: {status_post['system_health']}%")
    print(f"Threats post-remediation: {status_post['threats']}")
    assert len(status_post["threats"]) == 0, "Threat should be mitigated!"

    # ----------------------------------------------------
    # TEST 3: Memory Leak Demo
    # ----------------------------------------------------
    print("\n--- 5. Testing DEMO 3: Memory Leak Anomaly ---")
    # Trigger Memory Leak
    simulate_res = make_request("POST", "/api/simulate", {"stress_type": "memory", "enable": True})
    print(f"Simulated Memory Leak Enabled: {simulate_res['simulator_state']['memory_stress']}")
    
    # Wait for uvicorn metric collect + cache invalidate
    print("Waiting 3 seconds...")
    time.sleep(3.2)
    
    status = make_request("GET", "/api/status")
    print(f"System Health after Memory Leak: {status['system_health']}%")
    print(f"Alerts: {status['alerts']}")
    print(f"Recommended Actions: {status['recommended_actions']}")
    
    assert len(status["recommended_actions"]) > 0, "No recommendations generated for memory stress!"
    action = status["recommended_actions"][0]
    assert action["command"] == "PURGE_MEMORY_CACHES", f"Expected command PURGE_MEMORY_CACHES, got {action['command']}"
    print(f"Staged Action ID: {action['id']}, Command: {action['command']}, Action Type: {action['action_type']}")
    
    # Execute remediation
    remediate_res = make_request("POST", "/api/remediate", {"action_id": action["id"], "command": action["command"]})
    print(f"Remediation Execution result: {remediate_res}")
    assert remediate_res["success"] is True
    
    # Submit reinforcement feedback
    feedback_res = make_request("POST", "/api/feedback", {
        "action_id": action["id"],
        "success": True,
        "pre_health": status["system_health"],
        "post_health": 99.0
    })
    print(f"Feedback Response: {feedback_res}")
    
    # Verify recovery
    print("Waiting 3 seconds...")
    time.sleep(3.2)
    status_post = make_request("GET", "/api/status")
    print(f"Post-Remediation Health: {status_post['system_health']}%")
    print(f"Alerts post-remediation: {status_post['alerts']}")
    assert len(status_post["alerts"]) == 0, "Memory alerts should be cleared!"

    # ----------------------------------------------------
    # GET OTHER DATA
    # ----------------------------------------------------
    print("\n--- 6. Verifying History & AMD Hardware Endpoints ---")
    telemetry_history = make_request("GET", "/api/telemetry/history")
    print(f"Telemetry history records fetched: {len(telemetry_history)}")
    assert len(telemetry_history) > 0
    
    remediations_history = make_request("GET", "/api/remediations/history")
    print(f"Remediations history records fetched: {len(remediations_history)}")
    assert len(remediations_history) > 0
    
    agents = make_request("GET", "/api/agents")
    print(f"Agents status counts: {len(agents['agents'])}")
    print(f"AMD Hardware telemetry: {agents['amd_utilization']}")
    assert len(agents["agents"]) == 5
    assert "gpu_usage" in agents["amd_utilization"]
    
    # Reset system at the end
    make_request("POST", "/api/reset")
    print("\n--- ALL TESTS PASSED SUCCESSFULLY! ---")

if __name__ == "__main__":
    run_tests()
