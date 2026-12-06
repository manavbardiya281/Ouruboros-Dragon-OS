import os
import json
import subprocess
import random

# Get the path to our mock bin directory containing rocm-smi
BIN_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "bin")
ROCM_SMI_PATH = os.path.join(BIN_DIR, "rocm-smi.bat")

def get_amd_metrics(has_stress=False, has_threat=False, cpu_val=15.0, mem_val=45.0):
    """
    Retrieves AMD GPU and NPU hardware metrics.
    Runs the rocm-smi utility, and overlays dynamic stress/threat factors.
    """
    # Baseline defaults
    gpu_util = 12.0
    vram_used = 1.8  # GB
    vram_total = 16.0  # GB
    temp = 48.0  # C
    power = 42.0  # W
    inference_time = 120  # ms
    sim_count = 284
    
    # Try calling the local rocm-smi utility
    try:
        if os.path.exists(ROCM_SMI_PATH):
            result = subprocess.run(
                [ROCM_SMI_PATH, "--json"],
                capture_output=True,
                text=True,
                check=True
            )
            data = json.loads(result.stdout.strip())
            gpu_util = data.get("utilization", gpu_util)
            vram_used = data.get("vram_used_mb", vram_used * 1024) / 1024.0
            vram_total = data.get("vram_total_mb", vram_total * 1024) / 1024.0
            temp = data.get("temperature_c", temp)
            power = data.get("power_w", power)
    except Exception:
        # Fallback to simulation if execute fails
        pass

    # Apply dynamic telemetry metrics scaling based on workload and threats
    if has_stress:
        gpu_util = min(98.2, gpu_util + (cpu_val * 0.7) + random.uniform(3, 8))
        vram_used = min(15.4, vram_used + 3.8 + random.uniform(0.1, 0.4))
        temp = min(84.0, temp + (cpu_val * 0.35) + random.uniform(2, 4))
        power = min(250.0, power + (cpu_val * 2.1) + random.uniform(10, 20))
        inference_time = int(180 + (cpu_val * 0.9))
        sim_count = 1428
    elif has_threat:
        gpu_util = min(82.4, gpu_util + (mem_val * 0.4) + random.uniform(2, 5))
        vram_used = min(12.8, vram_used + 2.1 + random.uniform(0.1, 0.3))
        temp = min(74.0, temp + (mem_val * 0.2) + random.uniform(1, 3))
        power = min(175.0, power + (mem_val * 1.4) + random.uniform(5, 10))
        inference_time = int(320 + (mem_val * 0.6))
        sim_count = 1428
    else:
        # Idle status - apply standard micro-fluctuations
        gpu_util = max(5.0, min(18.0, gpu_util + random.uniform(-1.5, 1.5)))
        vram_used = max(1.0, min(3.5, vram_used + random.uniform(-0.08, 0.08)))
        temp = max(42.0, min(54.0, temp + random.uniform(-0.6, 0.6)))
        power = max(25.0, min(50.0, power + random.uniform(-1.5, 1.5)))
        inference_time = int(max(70, min(140, inference_time + random.randint(-8, 8))))
        sim_count = 284

    # Calculate dynamic NPU usage
    npu_usage = 4.0
    if has_threat:
        npu_usage = min(92.5, 25.0 + (mem_val * 0.4) + random.uniform(2, 5))
    elif has_stress:
        npu_usage = min(68.0, 15.0 + (cpu_val * 0.25) + random.uniform(1, 3))
    else:
        npu_usage = max(2.0, min(8.0, npu_usage + random.uniform(-0.5, 0.5)))

    return {
        "gpu_usage": round(gpu_util, 1),
        "npu_usage": round(npu_usage, 1),
        "vram_used_gb": round(vram_used, 2),
        "vram_total_gb": round(vram_total, 1),
        "gpu_temp_c": round(temp, 1),
        "gpu_power_w": round(power, 1),
        "inference_time_ms": inference_time,
        "rocm_status": "ROCm v6.2.0 - ROCm-SMI Active",
        "npu_driver": "Ryzen AI NPU Accelerator",
        "simulation_count": sim_count
    }
