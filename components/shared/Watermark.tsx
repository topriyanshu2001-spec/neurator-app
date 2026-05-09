"use client"
import { useSession } from "next-auth/react"

export function Watermark() {
  const { data: session } = useSession()
  const studentId = session?.user?.studentId || "NeuraTutor"

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9999,
        overflow: "hidden",
        opacity: 0.035,
        userSelect: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -200,
          display: "grid",
          gridTemplateColumns: "repeat(8, 1fr)",
          gridTemplateRows: "repeat(12, 1fr)",
          transform: "rotate(-45deg)",
          gap: "2rem",
          alignItems: "center",
          justifyItems: "center",
        }}
      >
        {Array.from({ length: 96 }).map((_, i) => (
          <span
            key={i}
            style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", color: "currentColor" }}
          >
            {studentId}
          </span>
        ))}
      </div>
    </div>
  )
}
