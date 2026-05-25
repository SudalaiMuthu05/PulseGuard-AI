"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts"

import {
  LayoutDashboard,
  Activity,
  AlertTriangle,
  Brain,
  Bell,
  Settings,
  Server
} from "lucide-react"

import { motion } from "framer-motion"

export default function Home() {

  const router = useRouter()
  const [activePage, setActivePage] = useState("Overview")
  const [metrics, setMetrics] = useState([])
  const [errors, setErrors] = useState([])
  const [aiInsight, setAiInsight] = useState(
    "Analyzing frontend telemetry..."
  )
  const [isLoaded, setIsLoaded] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const prevErrorsLen = useRef(0)
  const insightRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 1500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (errors.length > prevErrorsLen.current) {
      setShowToast(true)
      const timer = setTimeout(() => setShowToast(false), 5000)
      return () => clearTimeout(timer)
    }
    prevErrorsLen.current = errors.length
  }, [errors])

  useEffect(() => {
    if (insightRef.current) {
      insightRef.current.scrollTo({
        top: insightRef.current.scrollHeight,
        behavior: "smooth"
      })
    }
  }, [aiInsight])

  useEffect(() => {

    const fetchData = async () => {

      try {

        const res = await fetch(
          "http://localhost:8000/dashboard"
        )

        const data = await res.json()

        setMetrics(data.metrics || [])
        setErrors(data.errors || [])
        setAiInsight(
          data.ai_analysis ||
          "No AI insights available yet."
        )

      } catch (err) {

        console.error(err)

      }

    }

    fetchData()

    const interval = setInterval(fetchData, 2000)

    return () => clearInterval(interval)

  }, [])

  const lcpMetric =
    metrics.find((m) => m.name === "LCP")

  const clsMetric =
    metrics.find((m) => m.name === "CLS")

  const inpMetric =
    metrics.find((m) => m.name === "INP")

  const calculateHealthScore = () => {
    let score = 100
    if (lcpMetric?.value > 4) score -= 30
    if (clsMetric?.value > 0.25) score -= 20
    if (inpMetric?.value > 500) score -= 25
    if (errors.length > 0) score -= 25
    return Math.max(score, 0)
  }

  const healthScore = calculateHealthScore()

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Overview",
      href: null
    },
    {
      icon: Activity,
      label: "Metrics",
      href: "/metrics"
    },
    {
      icon: AlertTriangle,
      label: "Errors",
      href: null
    },
    {
      icon: Brain,
      label: "AI Insights",
      href: null
    },
    {
      icon: Server,
      label: "Deployments",
      href: "/deployments"
    },
    {
      icon: Bell,
      label: "Alerts",
      href: null
    },
    {
      icon: Settings,
      label: "Settings",
      href: null
    }
  ]

  return (
    <>
      {!isLoaded && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070B14] text-white">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-6"
          >
            <div className="flex gap-2">
              <span className="h-3 w-3 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "0ms" }}></span>
              <span className="h-3 w-3 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "150ms" }}></span>
              <span className="h-3 w-3 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "300ms" }}></span>
            </div>
            <div className="text-center text-gray-400 space-y-2">
              <p>Initializing AI Engine...</p>
              <p>Connecting Telemetry...</p>
              <p>Loading Frontend Signals...</p>
            </div>
          </motion.div>
        </div>
      )}

      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-8 left-1/2 -translate-x-1/2 z-[60] rounded-xl border border-red-500/50 bg-red-500/20 px-6 py-4 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-400" />
            <div>
              <p className="font-bold text-red-400">Critical frontend regression detected.</p>
              <p className="text-sm text-red-200">AI analysis initiated...</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className={`flex min-h-screen bg-[#070B14] text-white ${!isLoaded ? "opacity-0" : "opacity-100 transition-opacity duration-1000"}`}>

      {/* SIDEBAR */}

      <aside className="w-[260px] border-r border-white/10 bg-[#0B1120] p-6">

        <div className="mb-10">

          <h1 className="text-2xl font-bold text-purple-400">
            PulseGuard AI
          </h1>

          <p className="text-sm text-gray-400">
            Frontend Reliability Monitor
          </p>

        </div>

        <nav className="space-y-3">

          {menuItems.map((item, index) => {

            const Icon = item.icon

            return (

              <motion.div
                whileHover={{ scale: 1.03 }}
                key={index}
                onClick={() => {
                  if (item.href) {
                    router.push(item.href)
                  } else {
                    setActivePage(item.label)
                  }
                }}
                className={`
                  flex items-center gap-3
                  rounded-xl
                  px-4 py-3
                  cursor-pointer
                  transition-all
                  ${activePage === item.label
                    ? "bg-purple-600/30 border border-purple-500/40"
                    : "hover:bg-white/5"
                  }
                `}
              >

                <Icon size={20} />

                <span>{item.label}</span>

              </motion.div>

            )

          })}

        </nav>

        {/* LIVE STATUS */}

        <div className="mt-16 rounded-2xl border border-white/10 bg-white/5 p-4">

          <p className="text-sm text-gray-400">
            Current Website
          </p>

          <p className="mt-2 font-semibold">
            localhost:5173
          </p>

          <div className="mt-4 flex items-center gap-2">

            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </div>

            <span className="text-sm text-green-400">
              Live Monitoring Active
            </span>

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="flex-1 p-8">

        {/* HEADER */}

        <div className="mb-8 flex items-center justify-between">

          <div>

            <h1 className="text-4xl font-bold">
              {activePage}
            </h1>

            <p className="mt-2 text-gray-400">
              {activePage === "Overview" && "Real-time frontend performance overview"}
              {activePage === "AI Insights" && "Deep analysis of your frontend health"}
              {activePage === "Errors" && "Live stream of runtime frontend errors"}
              {activePage === "Deployments" && "Track your deployment history"}
              {activePage === "Alerts" && "Manage alert configurations"}
              {activePage === "Settings" && "Configure PulseGuard settings"}
            </p>

          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-3 text-blue-400 font-semibold">
              Deployment v2.1.4
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-3">
              Last 7 Days
            </div>
          </div>

        </div>

        {/* TOP METRIC CARDS */}

        {activePage === "Overview" && (
          <>
        <div className="grid grid-cols-4 gap-6">

          {[
            {
              title: "Largest Contentful Paint",
              value: lcpMetric
                ? `${lcpMetric.value.toFixed(2)}s`
                : "--",
              status: "Poor",
              color: "text-red-400"
            },
            {
              title: "Cumulative Layout Shift",
              value: clsMetric
                ? clsMetric.value.toFixed(3)
                : "--",
              status: "Needs Improvement",
              color: "text-orange-400"
            },
            {
              title: "Interaction to Next Paint",
              value: inpMetric
                ? `${inpMetric.value.toFixed(0)}ms`
                : "--",
              status: "Poor",
              color: "text-yellow-400"
            },
            {
              title: "JavaScript Errors",
              value: errors.length,
              status: "High",
              color: "text-purple-400"
            }
          ].map((card, index) => (

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              key={index}
              className="
                rounded-2xl
                border border-white/10
                bg-white/5 backdrop-blur-xl
                p-6
                shadow-xl
              "
            >

              <p className="text-sm text-gray-400">
                {card.title}
              </p>

              <h2 className={`mt-4 text-4xl font-bold ${card.color}`}>
                {card.value}
              </h2>

              <div className="mt-4 inline-block rounded-full bg-white/10 px-3 py-1 text-sm">

                {card.status}

              </div>

            </motion.div>

          ))}

        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="
            mt-8
            rounded-2xl
            border border-purple-500/20
            bg-white/5 backdrop-blur-xl
            p-8
            shadow-[0_0_50px_rgba(124,58,237,0.2)]
          "
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400">
                Frontend Health Score
              </p>
              <h1 className="
                mt-2
                text-6xl
                font-bold
                text-purple-400
              ">
                {healthScore}/100
              </h1>
            </div>
            <div className="
              rounded-full
              bg-purple-500/20
              px-6 py-3
              text-purple-300
            ">
              AI Evaluated
            </div>
          </div>
        </motion.div>

        {/* MAIN CONTENT GRID */}

        <div className="mt-8 grid grid-cols-1 gap-6">

          {/* PERFORMANCE CHART */}

          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-2xl font-semibold">
                Performance Trend
              </h2>

              <div className="rounded-lg bg-white/5 px-4 py-2 text-sm">
                Live Data
              </div>

            </div>

            <div className="flex h-[350px] items-center justify-center text-gray-500">

              <ResponsiveContainer width="100%" height="100%">

                <LineChart data={metrics}>

                  <XAxis dataKey="name" stroke="#666" />

                  <YAxis stroke="#666" />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#7C3AED"
                    strokeWidth={3}
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          </div>

        </div>

        </>
        )}

        {/* LIVE ERROR TABLE */}
        {activePage === "Errors" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="
            rounded-2xl
            border border-white/10
            bg-white/5 backdrop-blur-xl
            p-6
          "
        >
          <h2 className="mb-6 text-2xl font-semibold">
            Runtime Errors
          </h2>
          <div className="space-y-4">
            {errors.map((err, index) => (
              <div
                key={index}
                className="
                  rounded-xl
                  border border-red-500/20
                  bg-red-500/10
                  p-4
                "
              >
                <p className="font-semibold text-red-400">
                  {err.message}
                </p>
                <p className="mt-2 text-sm text-gray-400">
                  {err.file || err.filename || "Unknown File"}
                </p>
              </div>
            ))}
            {errors.length === 0 && (
              <p className="text-gray-400">No runtime errors detected.</p>
            )}
          </div>
        </motion.div>
        )}

        {activePage === "AI Insights" && (
          <div className="rounded-2xl border border-purple-500/30 bg-white/5 backdrop-blur-xl shadow-[0_0_40px_rgba(124,58,237,0.15)] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-semibold">AI Insight</h2>
              <div className="rounded-full bg-purple-600 px-3 py-1 text-xs">NEW</div>
            </div>
            <div className="rounded-xl border border-purple-500/20 bg-purple-500/10 p-4">
              <h3 className="text-xl font-bold text-purple-400">AI Root Cause Analysis</h3>
              <div className="mt-4 inline-block rounded-full bg-purple-500/20 px-4 py-2 text-sm text-purple-300">
                Confidence Score: 91%
              </div>
              <div
                ref={insightRef}
                className="mt-4 max-h-[400px] overflow-auto whitespace-pre-wrap text-sm leading-7 text-gray-300"
              >
                {aiInsight}
              </div>
            </div>
          </div>
        )}

      </main>

      </div>
    </>
  )
}

