import { useEffect, useState } from "react"
import { Button } from "./ui/button"
import { apiBase } from "@/lib/api"

export function ServiceHealth() {
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState("Checking…")
  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)
    let current = true
    async function check() {
      try {
        const url = new URL("/health", new URL(apiBase, location.href))
        const response = await fetch(url, { signal: controller.signal, cache: "no-store" })
        const healthy = response.ok && (await response.json()).status === "ok"
        if (current) setStatus(healthy ? "Available" : "Unavailable")
      } catch {
        if (current) setStatus("Unavailable")
      } finally {
        window.clearTimeout(timeout)
      }
    }
    void check()
    return () => { current = false; controller.abort(); window.clearTimeout(timeout) }
  }, [attempt])
  return <section aria-label="Service health" className="flex items-center justify-between gap-3 py-2">
    <span role="status">Backend status · {status}</span>
    <Button type="button" size="sm" variant="outline" disabled={status === "Checking…"}
      onClick={() => { setStatus("Checking…"); setAttempt(value => value + 1) }}>Check again</Button>
  </section>
}
