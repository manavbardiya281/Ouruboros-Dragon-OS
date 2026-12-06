"""
Part 4 AMD Verification Script
Tests all new Part 4 endpoints:
- GET /api/hardware
- POST /api/benchmark
- POST /api/autonomous
- GET /api/memory
- POST /api/simulate (database_crash, network_failure)
- POST /api/reset
"""
import urllib.request
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def make_request(method, path, data=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    req_data = json.dumps(data).encode("utf-8") if data is not None else None
    print(f"[{method}] {url} ...")
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as response:
        body = response.read().decode("utf-8")
        return json.loads(body)

def section(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def run_tests():
    section("1. Health Check")
    health = make_request("GET", "/api/health")
    assert health["status"] == "online", "Backend not online!"
    print(f"  OK — {health['backend']}")

    section("2. Reset System")
    make_request("POST", "/api/reset")
    print("  OK — System reset to baseline")

    # ----------------------------------------------------------------
    section("3. GET /api/hardware — AMD Hardware Telemetry")
    hw = make_request("GET", "/api/hardware")
    print(f"  GPU Usage:      {hw['gpu_usage']}%")
    print(f"  NPU Usage:      {hw['npu_usage']}%")
    print(f"  VRAM:           {hw['vram_used_gb']} GB / {hw['vram_total_gb']} GB")
    print(f"  Temperature:    {hw['gpu_temp_c']}°C")
    print(f"  Power Draw:     {hw['gpu_power_w']}W")
    print(f"  Inference:      {hw['inference_time_ms']} ms")
    print(f"  ROCm Status:    {hw['rocm_status']}")
    assert "gpu_usage" in hw
    assert "vram_used_gb" in hw
    print("  OK — All hardware fields present")

    # ----------------------------------------------------------------
    section("4. POST /api/benchmark — GPU Speed Test")
    print("  Running benchmark (takes ~2s)...")
    bench = make_request("POST", "/api/benchmark")
    print(f"  CPU Timelines:  {bench['cpu_timelines']} in {bench['cpu_time_s']}s")
    print(f"  GPU Timelines:  {bench['gpu_timelines']} in {bench['gpu_time_s']}s")
    print(f"  Speedup:        {bench['speedup_multiplier']}× faster on AMD GPU")
    print(f"  Accelerator:    {bench['accelerator_status']}")
    assert bench["gpu_timelines"] > bench["cpu_timelines"]
    assert bench["cpu_time_s"] > bench["gpu_time_s"]
    print("  OK — GPU outperforms CPU as expected")

    # ----------------------------------------------------------------
    section("5. POST /api/autonomous — Toggle Autonomous Mode ON")
    auto = make_request("POST", "/api/autonomous", {"enabled": True})
    assert auto["autonomous_mode"] is True
    print("  OK — Autonomous mode ENABLED")

    section("6. POST /api/simulate — Database Crash scenario")
    sim = make_request("POST", "/api/simulate", {"stress_type": "database_crash", "enable": True})
    assert sim["simulator_state"]["database_crash"] is True
    print("  OK — database_crash enabled")

    time.sleep(3.2)
    status = make_request("GET", "/api/status")
    print(f"  Health after DB crash: {status['system_health']}%")
    print(f"  Alerts: {[a['component'] for a in status['alerts']]}")
    print(f"  Autonomous mode in response: {status.get('autonomous_mode')}")
    assert len(status["alerts"]) > 0, "Database crash should generate alerts!"
    assert any(a["component"] == "Database" for a in status["alerts"]), "Missing Database alert!"
    print("  OK — Database crash detected and alerted")

    section("7. Reset then POST /api/simulate — Network Failure scenario")
    make_request("POST", "/api/reset")
    sim = make_request("POST", "/api/simulate", {"stress_type": "network_failure", "enable": True})
    assert sim["simulator_state"]["network_failure"] is True
    print("  OK — network_failure enabled")

    time.sleep(3.2)
    status = make_request("GET", "/api/status")
    print(f"  Health after Network Failure: {status['system_health']}%")
    print(f"  Alerts: {[a['component'] for a in status['alerts']]}")
    assert len(status["alerts"]) > 0, "Network failure should generate alerts!"
    assert any(a["component"] == "Network" for a in status["alerts"]), "Missing Network alert!"
    print("  OK — Network failure detected and alerted")

    # ----------------------------------------------------------------
    section("8. POST /api/autonomous — Toggle Autonomous Mode OFF")
    auto = make_request("POST", "/api/autonomous", {"enabled": False})
    assert auto["autonomous_mode"] is False
    print("  OK — Autonomous mode DISABLED")

    # ----------------------------------------------------------------
    section("9. GET /api/memory — Memory Layer History")
    mem = make_request("GET", "/api/memory")
    print(f"  Total memory records: {mem['total']}")
    print(f"  Sample records: {[r['category'] for r in mem['records'][:5]]}")
    print("  OK — Memory layer accessible")

    # ----------------------------------------------------------------
    section("10. Final Reset")
    make_request("POST", "/api/reset")
    status = make_request("GET", "/api/status")
    print(f"  Post-Reset Health: {status['system_health']}%")
    assert len(status["threats"]) == 0, "All threats should be cleared after reset"
    print("  OK — Clean reset successful")

    section("ALL PART 4 TESTS PASSED ✓")

if __name__ == "__main__":
    run_tests()
