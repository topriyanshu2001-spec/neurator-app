"use client"
import Link from "next/link"

function NeuraTutorLogo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D4FF"/>
          <stop offset="100%" stopColor="#7B61FF"/>
        </linearGradient>
        <filter id="glow1">
          <feGaussianBlur stdDeviation="2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <rect width="96" height="96" rx="24" fill="#0A0F1A"/>
      <circle cx="48" cy="48" r="36" fill="#060A12" stroke="url(#lg1)" strokeWidth="1.5" opacity="0.6"/>
      <g opacity="0.3" stroke="url(#lg1)" strokeWidth="1">
        <line x1="48" y1="20" x2="30" y2="40"/><line x1="48" y1="20" x2="66" y2="40"/>
        <line x1="30" y1="40" x2="36" y2="64"/><line x1="66" y1="40" x2="60" y2="64"/>
        <line x1="30" y1="40" x2="60" y2="64"/><line x1="66" y1="40" x2="36" y2="64"/>
        <line x1="36" y1="64" x2="60" y2="64"/><line x1="30" y1="40" x2="66" y2="40"/>
      </g>
      <g filter="url(#glow1)">
        <circle cx="48" cy="20" r="5" fill="#00D4FF"/>
        <circle cx="30" cy="40" r="4.5" fill="#7B61FF"/>
        <circle cx="66" cy="40" r="4.5" fill="#00D4FF"/>
        <circle cx="36" cy="64" r="4" fill="#00FFB2"/>
        <circle cx="60" cy="64" r="4" fill="#7B61FF"/>
        <circle cx="48" cy="42" r="7" fill="url(#lg1)" opacity="0.95"/>
      </g>
    </svg>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen text-white" style={{background: "linear-gradient(135deg, #060A12 0%, #0D1525 50%, #060A12 100%)"}}>

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5" style={{borderBottom: "1px solid rgba(255,255,255,0.06)"}}>
        <div className="flex items-center gap-3">
          <NeuraTutorLogo size={40} />
          <div>
            <span className="text-xl font-black" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"}}>Neura</span>
            <span className="text-xl font-light text-white/80">Tutor</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-white/60 hover:text-white px-4 py-2 transition-all">Login</Link>
          <Link href="/login" className="text-sm font-semibold px-5 py-2.5 rounded-xl transition-all" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)"}}>Get Started Free</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex flex-col items-center justify-center text-center px-4 pt-20 pb-16">
        <div className="inline-block text-xs font-semibold px-4 py-1.5 rounded-full mb-8 tracking-widest uppercase" style={{background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)", color: "#00D4FF"}}>
          AI-Powered GPAT Preparation Platform
        </div>

        <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight tracking-tight">
          NIPER is No Longer
          <br/>
          <span style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF, #00FFB2)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"}}>
            Just a Dream
          </span>
        </h1>

        <p className="text-white/50 text-lg max-w-2xl mb-4 leading-relaxed">
          The smartest GPAT preparation platform in India. NeuraTutor adapts to your weaknesses, learns from 10+ years of past papers, and builds your mastery concept by concept.
        </p>

        <p className="text-white/30 text-sm mb-10 italic">
          Your rank is not decided by how hard you study. It is decided by how smart you prepare.
        </p>

        <div className="flex gap-4 flex-wrap justify-center mb-16">
          <Link href="/login" className="font-bold text-lg px-10 py-4 rounded-2xl transition-all shadow-2xl" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)", boxShadow: "0 0 40px rgba(0,212,255,0.3)"}}>
            Start Preparing Now
          </Link>
          <Link href="/login" className="font-bold text-lg px-10 py-4 rounded-2xl transition-all" style={{border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)"}}>
            Try Demo Login
          </Link>
        </div>

        {/* Stats */}
        <div className="flex gap-12 flex-wrap justify-center mb-16">
          {[
            { num: "10+", label: "Years of Past Papers" },
            { num: "5000+", label: "GPAT Questions" },
            { num: "AI", label: "Adaptive Learning" },
            { num: "24/7", label: "AI Doubt Solver" },
          ].map(s => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-black mb-1" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"}}>{s.num}</div>
              <div className="text-xs text-white/40 uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="px-8 pb-16 max-w-6xl mx-auto">
        <h2 className="text-3xl font-black text-center mb-12 text-white/90">Everything You Need to Crack GPAT</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Adaptive AI Quiz", desc: "Questions adapt in real-time. Harder when you excel, targeted when you struggle. No more wasting time on what you already know.", color: "#00D4FF" },
            { title: "Past Paper Analysis", desc: "10+ years of GPAT papers deeply analyzed. Know exactly which concepts appear most, their frequency, and weightage.", color: "#7B61FF" },
            { title: "AI Doubt Solver", desc: "Ask any pharmacy question in text or upload your textbook image. Get instant detailed expert explanations.", color: "#00FFB2" },
            { title: "Daily Current Affairs", desc: "Fresh pharmacy news daily with GPAT-relevant MCQs. Drug approvals, FDA updates, research — all exam-focused.", color: "#00D4FF" },
            { title: "Concept Mastery Tracker", desc: "Know your mastery level for every concept. AI generates personalized lessons exactly where you are weak.", color: "#7B61FF" },
            { title: "Institute Dashboard", desc: "For coaching institutes — manage batches, track student performance, generate reports, and grow faster.", color: "#00FFB2" },
          ].map(f => (
            <div key={f.title} className="rounded-2xl p-6 transition-all hover:scale-105" style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)"}}>
              <div className="w-2 h-8 rounded-full mb-4" style={{background: f.color}}/>
              <h3 className="font-bold text-lg mb-2 text-white/90">{f.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center px-8 py-16" style={{background: "rgba(0,212,255,0.04)", borderTop: "1px solid rgba(0,212,255,0.1)"}}>
        <h2 className="text-4xl font-black mb-4">Ready to Make NIPER Your Reality?</h2>
        <p className="text-white/40 mb-8 text-lg">Join thousands of GPAT aspirants training smarter with AI</p>
        <Link href="/login" className="inline-block font-bold text-xl px-12 py-5 rounded-2xl" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)", boxShadow: "0 0 60px rgba(0,212,255,0.4)"}}>
          Start Free Today
        </Link>
      </div>

      {/* Footer */}
      <div className="text-center py-8 text-white/20 text-sm" style={{borderTop: "1px solid rgba(255,255,255,0.05)"}}>
        NeuraTutor 2025 — Built for GPAT Aspirants across India
      </div>
    </div>
  )
}