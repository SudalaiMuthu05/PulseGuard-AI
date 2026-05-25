import { onCLS, onLCP, onINP } from "web-vitals"

function sendMetric(metric) {
  // Skip INP=0 — those are meaningless pre-interaction baselines
  if (metric.name === "INP" && metric.value === 0) return

  fetch("http://localhost:8000/metrics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name:   metric.name,
      value:  metric.value,
      rating: metric.rating,
      delta:  metric.delta,
      id:     metric.id,
    })
  })

  console.log("[PulseGuard] Metric sent:", metric.name, metric.value, metric.rating)
}

// reportAllChanges: true — INP updates on every interaction, not just page unload
onCLS(sendMetric, { reportAllChanges: true })
onLCP(sendMetric, { reportAllChanges: true })
onINP(sendMetric, { reportAllChanges: true })

window.addEventListener("error", (event) => {
  fetch("http://localhost:8000/errors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: event.message,
      file:    event.filename,
      line:    event.lineno
    })
  })
  console.log("[PulseGuard] Error sent:", event.message)
})
