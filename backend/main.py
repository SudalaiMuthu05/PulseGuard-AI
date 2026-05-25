from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ai_service import analyze_metrics, analyze_deployment
import time

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

metrics_store = {}  # keyed by metric name, stores latest reading
errors_store = []
latest_ai_analysis = "No issues detected yet."

# Deployment snapshot tracking
deployment_info = {
    "version": "v2.1.4",
    "commit": "a9f21d4",
    "status": "Successful",
    "deployed_at": "10:02 AM",
    "environment": "Production",
    "region": "AP-SOUTH-1",
    "timeline": [
        {"time": "09:58 AM", "event": "Build Started",                   "type": "info"},
        {"time": "10:00 AM", "event": "Deployment Initiated",             "type": "info"},
        {"time": "10:02 AM", "event": "Release Published",                "type": "success"},
        {"time": "10:03 AM", "event": "LCP Spike Detected",               "type": "warning"},
        {"time": "10:04 AM", "event": "Runtime Errors Increased",         "type": "error"},
        {"time": "10:05 AM", "event": "AI Regression Analysis Triggered", "type": "ai"},
    ]
}

# Baseline "before deployment" snapshot (simulated pre-deploy state)
baseline_snapshot = {
    "LCP":      2.1,
    "CLS":      0.04,
    "INP":      180.0,
    "errors":   0
}

latest_deployment_analysis = "Awaiting deployment telemetry..."

@app.get("/")
async def home():
    return {"message": "PulseGuard AI Backend Running"}

@app.post("/metrics")
async def receive_metrics(data: dict):
    global latest_ai_analysis

    name = data.get("name", "unknown")
    metrics_store[name] = data  # always keep latest reading per metric

    print(f"\n===== METRIC RECEIVED: {name} = {data.get('value')} ({data.get('rating')}) =====")

    try:
        lcp    = float(metrics_store["LCP"]["value"])  if "LCP"  in metrics_store else 0
        cls_v  = float(metrics_store["CLS"]["value"])  if "CLS"  in metrics_store else 0
        inp    = float(metrics_store["INP"]["value"])  if "INP"  in metrics_store else 0
        err_ct = len(errors_store)

        # Trigger AI when ANY metric is outside Good thresholds
        needs_analysis = (
            lcp   > 2.5  or
            cls_v > 0.1  or
            inp   > 200  or
            err_ct > 0
        )

        if needs_analysis:
            latest_ai_analysis = analyze_metrics(
                list(metrics_store.values()),
                errors_store[-5:]
            )
    except Exception as e:
        print("AI Error:", e)

    return {"status": "metric received"}

@app.post("/errors")
async def receive_errors(data: dict):
    errors_store.append(data)

    print("\n===== ERROR RECEIVED =====")
    print(data)

    return {"status": "error received"}

@app.get("/dashboard")
async def dashboard():
    return {
        "metrics":     list(metrics_store.values()),
        "errors":      errors_store,
        "ai_analysis": latest_ai_analysis
    }

@app.get("/deployments")
async def deployments():
    global latest_deployment_analysis

    # Build live "after" snapshot from latest telemetry
    def latest_metric(name):
        entry = metrics_store.get(name)
        return float(entry["value"]) if entry else None

    after = {
        "LCP":    latest_metric("LCP"),
        "CLS":    latest_metric("CLS"),
        "INP":    latest_metric("INP"),
        "errors": len(errors_store)
    }

    # Build comparison deltas
    def delta(name):
        b = baseline_snapshot.get(name)
        a = after.get(name)
        if a is None:
            return None
        return round(a - b, 4)

    def regression_status(name, d):
        if d is None:
            return "No Data"
        thresholds = {
            "LCP":    (0.5,  1.0),
            "CLS":    (0.05, 0.15),
            "INP":    (50,   150),
            "errors": (1,    5),
        }
        warn, crit = thresholds.get(name, (0, 0))
        if d <= 0:
            return "Improved"
        if d < warn:
            return "Stable"
        if d < crit:
            return "Warning"
        return "Critical"

    comparison = []
    for metric in ["LCP", "CLS", "INP", "errors"]:
        b_val = baseline_snapshot[metric]
        a_val = after[metric]
        d     = delta(metric)
        comparison.append({
            "metric": metric,
            "before": b_val,
            "after":  round(a_val, 4) if a_val is not None else None,
            "delta":  d,
            "status": regression_status(metric, d)
        })

    # Determine overall regression risk
    statuses    = [c["status"] for c in comparison]
    risk_level  = "Low"
    if "Critical" in statuses:
        risk_level = "Critical"
    elif "Warning" in statuses:
        risk_level = "Warning"

    # Trigger AI analysis when there's real data
    if any(after[k] is not None for k in ["LCP", "CLS", "INP"]):
        try:
            latest_deployment_analysis = analyze_deployment(
                deployment_info["version"],
                baseline_snapshot,
                after,
                comparison
            )
        except Exception as e:
            print("Deployment AI Error:", e)

    # Incident correlation
    incidents = []
    if after["LCP"] and after["LCP"] > baseline_snapshot["LCP"] * 1.3:
        incidents.append({"incident": "LCP Spike",        "version": deployment_info["version"]})
    if after["errors"] > baseline_snapshot["errors"]:
        incidents.append({"incident": "Runtime Error Surge", "version": deployment_info["version"]})
    if after["INP"] and after["INP"] > baseline_snapshot["INP"] * 1.3:
        incidents.append({"incident": "Interaction Latency", "version": deployment_info["version"]})
    if after["CLS"] and after["CLS"] > baseline_snapshot["CLS"] * 2:
        incidents.append({"incident": "Layout Instability", "version": deployment_info["version"]})

    # Rollback recommendation score
    critical_count  = statuses.count("Critical")
    rollback_score  = min(50 + critical_count * 15, 97)
    recommend_rollback = critical_count >= 2

    return {
        "deployment":           deployment_info,
        "baseline":             baseline_snapshot,
        "after":                after,
        "comparison":           comparison,
        "risk_level":           risk_level,
        "ai_analysis":          latest_deployment_analysis,
        "incidents":            incidents,
        "rollback_recommended": recommend_rollback,
        "rollback_score":       rollback_score
    }
