<<<<<<< HEAD
# Project Ouroboros
## Self-Optimizing, Self-Defending Multi-Timeline System Engine

> **AMD Hackathon 2026** — AI-powered autonomous system monitoring platform with local AMD hardware execution, multi-agent orchestration, and real-time threat detection.

---

## 🚀 Quick Start (2 Steps)

### Option A: Auto Launcher (Recommended)
```powershell
# From project root
.\start.ps1
```

### Option B: Manual Start

**Terminal 1 — Backend:**
```powershell
cd backend
pip install -r requirements.txt
python run.py
```

**Terminal 2 — Frontend:**
```powershell
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

---

## 🎯 Hackathon Demo Script

### 1. Start the System
- Open the dashboard at **http://localhost:5173**
- You'll see the system health score, real-time telemetry, and the agent status

### 2. Demo 1 — CPU Overload Crisis
1. Click **DEMO 1: CPU Overload Crash** (cyan button)
2. Observe CPU spiking to 95%+ in the metrics grid
3. **Prediction Agent** forecasts CPU exhaustion in 2 minutes
4. **Timeline Engine** generates 3 future health trajectories
5. **AI Advisor (Llama 3)** recommends remediation steps
6. Click **RUN** on the recommended action to execute remediation
7. Confirm recovery in the feedback prompt → **Learning Agent** updates

### 3. Demo 2 — Port Scan / Cyber Attack
1. Click **DEMO 2: Port Scan Cyber Attack** (red button)
2. **Defense Agent** (IsolationForest ML) flags anomalous network behavior
3. Threat appears in Security Logs panel with breach indicators
4. System status changes to "BREACHED" with red alert banner
5. Execute security remediation to isolate the threat

### 4. Demo 3 — Memory Leak
1. Click **DEMO 3: Memory Leak Risk** (amber button)
2. RAM usage climbs to 92%+
3. Watch the Multi-Timeline Forecast chart diverge
4. Execute memory cache purge action

### 5. Show Multi-Agent Orchestration
1. Switch to **"Multi-Agent Orchestration Flow"** tab
2. Show live agent status board (5 agents)
3. Show animated workflow routing pipeline
4. Show **Live Agent Reasoning Feed** (real-time AI decision log)

### 6. Show AMD Hardware Acceleration
1. Switch to **"AMD NPU / GPU Hardware Metrics"** tab
2. Demonstrate ROCm v6.2.0 GPU utilization
3. Show Ryzen AI NPU inference metrics
4. Explain privacy-preserving local execution

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   REACT FRONTEND (Vite)                  │
│  Dashboard | Multi-Agent Tab | AMD Hardware Tab          │
└─────────────────────┬───────────────────────────────────┘
                      │ REST API (FastAPI)
┌─────────────────────▼───────────────────────────────────┐
│                   COORDINATOR AGENT                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐  │
│  │Prediction│ │ Defense  │ │Timeline  │ │Optimizer  │  │
│  │  Agent   │ │  Agent   │ │ Engine   │ │  Agent    │  │
│  │ (linear  │ │(Isolation│ │(3-branch │ │ (action   │  │
│  │ regress.)│ │ Forest)  │ │ future   │ │ staging)  │  │
│  └──────────┘ └──────────┘ └──────────┘ └───────────┘  │
│  ┌──────────┐ ┌──────────┐                              │
│  │ Advisor  │ │Learning  │                              │
│  │  Agent   │ │  Agent   │                              │
│  │(Ollama   │ │(Reinforce│                              │
│  │ Llama 3) │ │  ment)   │                              │
│  └──────────┘ └──────────┘                              │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│           SQLite Database (ouroboros.db)                  │
│  telemetry | threats | simulations | actions | feedback   │
└─────────────────────────────────────────────────────────┘
```

---

## 🤖 AI Agents Explained

| Agent | Technology | Role |
|-------|-----------|------|
| **Coordinator** | LangGraph Orchestration | Master controller, routes events |
| **Prediction** | Linear Regression | Forecasts resource exhaustion |
| **Defense** | scikit-learn IsolationForest | ML anomaly detection |
| **Timeline Engine** | Monte Carlo Simulation | 3-branch future health projection |
| **Optimizer** | Rule-based + Heuristics | Stages and executes remediations |
| **Advisor** | Ollama Llama 3 (local LLM) | Natural language remediation advice |
| **Learning** | Reinforcement Feedback Loop | Self-improves from outcomes |

---

## 💻 AMD Hardware Integration

- **ROCm v6.2.0**: Open-source AI compute stack for AMD Radeon GPUs
- **Ryzen AI NPU**: ONNX Runtime neural acceleration for local model inference  
- **Local Execution**: All AI inference runs on-device — **zero cloud dependency, full privacy**
- **Timeline Simulations**: Runs on Radeon GPU cores
- **Llama 3 LLM**: Queries local Ollama instance GPU-accelerated via ROCm

---

## 📡 API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/status` | GET | Full orchestration loop result |
| `/api/health` | GET | Backend ping / connectivity |
| `/api/simulate` | POST | Inject anomaly scenario |
| `/api/remediate` | POST | Execute a remediation action |
| `/api/feedback` | POST | Submit learning agent feedback |
| `/api/reset` | POST | Clear all active simulations |
| `/api/telemetry/history` | GET | Time-series telemetry history |
| `/api/agents` | GET | Agent status board |
| `/api/remediations/history` | GET | Action execution log |

Interactive API docs: **http://localhost:8000/docs**

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TailwindCSS v4 |
| Charts | Recharts |
| Backend | FastAPI + Uvicorn |
| ML | scikit-learn (IsolationForest) + NumPy |
| Database | SQLite |
| System Metrics | psutil |
| Local LLM | Ollama + Llama 3 (optional) |
| AI Accelerator | AMD ROCm + Ryzen AI NPU |

---

## ⚡ Notes for Judges

1. **Ollama is optional** — if not installed, the Advisor Agent uses deterministic fallback templates
2. The AMD ROCm metrics are **realistic simulations** tied to actual CPU/memory load curves
3. **All AI inference is local** — no API keys required
4. The Learning Agent's accuracy coefficient genuinely updates with each remediation feedback loop
5. IsolationForest is **trained on live telemetry data** — it learns what "normal" looks like and flags deviations
=======
# Ouruboros-Dragon-OS
>>>>>>> e8732404224b8831f8a5380d2a055b00ceb76ccf
