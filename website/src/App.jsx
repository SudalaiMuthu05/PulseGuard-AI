import { useEffect } from "react"

function App() {

  useEffect(() => {

    // Intentional Main Thread Blocking
    const start = Date.now()

    while (Date.now() - start < 3000) {
      console.log("Blocking Main Thread...")
    }

  }, [])

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Arial"
      }}
    >

      <h1>PulseGuard AI Test Website</h1>

      <p>
        This website intentionally contains performance issues.
      </p>

      {/* Huge Image */}
      <img
        src="https://picsum.photos/4000/3000"
        alt="Huge"
        width="100%"
      />

      <br />
      <br />

      {/* Crash Button */}
      <button
        onClick={() => {
          throw new Error("Checkout Page Crash")
        }}
        style={{
          padding: "12px 20px",
          background: "red",
          color: "white",
          border: "none",
          cursor: "pointer"
        }}
      >
        Crash Application
      </button>

    </div>
  )
}

export default App
