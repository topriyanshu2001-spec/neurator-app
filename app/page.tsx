[System.IO.File]::WriteAllText("C:\Users\priya\Downloads\neurator-complete\neurator\app\page.tsx", '"use client"
import Link from "next/link"
import { useState } from "react"

function NeuraTutorLogo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D4FF"/><stop offset="100%" stopColor="#7B61FF"/>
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

const STUDENT_FEATURES = [
  "Adaptive GPAT Quiz",
  "Daily Current Affairs",
  "Basic Progress Tracking",
  "Past Paper Questions",
  "Concept-wise Practice",
]

const INSTITUTE_BASIC_FEATURES = [
  "Everything in Student Plan",
  "Institute Dashboard",
  "Student Management",
  "Batch Management",
  "Basic Analytics",
  "Progress Reports",
]

const INSTITUTE_PRO_FEATURES = [
  "Everything in Basic Plan",
  "AI Tutor with Image Upload",
  "Full AI Customized PYQ",
  "Advanced Analytics",
  "AI Doubt Solver",
  "Concept Mastery Tracking",
  "AI Generated Questions",
  "Priority Support",
  "Custom Branding",
  "Unlimited Students",
]

function PricingModal({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"student" | "institute">("student")

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background: "rgba(0,0,0,0.85)"}}>
      <div className="w-full max-w-5xl max-h-screen overflow-y-auto rounded-3xl p-8" style={{background: "#0D1525", border: "1px solid rgba(255,255,255,0.1)"}}>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black text-white">Simple, Transparent Pricing</h2>
            <p className="text-white/40 mt-1">Invest in your GPAT success</p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white text-2xl w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/10 transition-all">x</button>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-2 mb-8 p-1 rounded-2xl w-fit" style={{background: "rgba(255,255,255,0.05)"}}>
          {(["student", "institute"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold transition-all capitalize"
              style={tab === t ? {background: "linear-gradient(90deg,#00D4FF,#7B61FF)", color: "#fff"} : {color: "rgba(255,255,255,0.4)"}}>
              {t === "student" ? "For Students" : "For Institutes"}
            </button>
          ))}
        </div>

        {tab === "student" && (
          <div>
            <p className="text-white/40 text-sm mb-6">Individual student plans — access from any device</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Monthly */}
              <div className="rounded-2xl p-6" style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)"}}>
                <div className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-4">Monthly Plan</div>
                <div className="mb-2">
                  <span className="text-4xl font-black text-white">Contact Us</span>
                </div>
                <p className="text-white/30 text-xs mb-6">per student / month</p>
                <div className="space-y-3 mb-8">
                  {STUDENT_FEATURES.map(f => (
                    <div key={f} className="flex items-center gap-2 text-sm text-white/70">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{background: "rgba(0,212,255,0.2)"}}>
                        <div className="w-1.5 h-1.5 rounded-full" style={{background: "#00D4FF"}}/>
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
                <Link href="/login" className="block text-center py-3 rounded-xl font-semibold text-sm transition-all" style={{border: "1px solid rgba(0,212,255,0.4)", color: "#00D4FF"}}>
                  Get Started
                </Link>
              </div>

              {/* Annual */}
              <div className="rounded-2xl p-6 relative" style={{background: "linear-gradient(135deg, rgba(0,212,255,0.08), rgba(123,97,255,0.08))", border: "1px solid rgba(0,212,255,0.2)"}}>
                <div className="absolute -top-3 left-6 text-xs font-bold px-3 py-1 rounded-full" style={{background: "linear-gradient(90deg,#00D4FF,#7B61FF)"}}>BEST VALUE</div>
                <div className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-4">Annual Plan</div>
                <div className="mb-2">
                  <span className="text-4xl font-black text-white">Contact Us</span>
                </div>
                <p className="text-white/30 text-xs mb-6">per student / year — save 2 months</p>
                <div className="space-y-3 mb-8">
                  {STUDENT_FEATURES.map(f => (
                    <div key={f} className="flex items-center gap-2 text-sm text-white/70">
                      <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{background: "rgba(0,212,255,0.2)"}}>
                        <div className="w-1.5 h-1.5 rounded-full" style={{background: "#00D4FF"}}/>
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
                <Link href="/login" className="block text-center py-3 rounded-xl font-semibold text-sm transition-all" style={{background: "linear-gradient(90deg,#00D4FF,#7B61FF)", color: "#fff"}}>
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}

        {tab === "institute" && (
          <div>
            <p className="text-white/40 text-sm mb-6">Manage your entire institute — students, batches, analytics</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Basic Monthly */}
              <div className="rounded-2xl p-5" style={{background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)"}}>
                <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Basic</div>
                <div className="text-xs text-white/30 mb-4">Monthly</div>
                <div className="mb-1"><span className="text-2xl font-black text-white">Contact Us</span></div>
                <p className="text-white/30 text-xs mb-5">/month</p>
                <div className="space-y-2 mb-6">
                  {INSTITUTE_BASIC_FEATURES.map(f => (
                    <div key={f} className="flex items-start gap-2 text-xs text-white/60">
                      <div className="w-3 h-3 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{background: "rgba(123,97,255,0.3)"}}>
                        <div className="w-1 h-1 rounded-full" style={{background: "#7B61FF"}}/>
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
                <Link href="/login" className="block text-center py-2.5 rounded-xl font-semibold text-xs transition-all" style={{border: "1px solid rgba(123,97,255,0.4)", color: "#7B61FF"}}>
                  Contact Us
                </Link>
              </div>

              {/* Basic Annual */}
              <div className="rounded-2xl p-5" style={{background: "rgba(123,97,255,0.06)", border: "1px solid rgba(123,97,255,0.2)"}}>
                <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Basic</div>
                <div className="text-xs mb-4" style={{color: "#7B61FF"}}>Annual — Save 2 months</div>
                <div className="mb-1"><span className="text-2xl font-black text-white">Contact Us</span></div>
                <p className="text-white/30 text-xs mb-5">/year</p>
                <div className="space-y-2 mb-6">
                  {INSTITUTE_BASIC_FEATURES.map(f => (
                    <div key={f} className="flex items-start gap-2 text-xs text-white/60">
                      <div className="w-3 h-3 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{background: "rgba(123,97,255,0.3)"}}>
                        <div className="w-1 h-1 rounded-full" style={{background: "#7B61FF"}}/>
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
                <Link href="/login" className="block text-center py-2.5 rounded-xl font-semibold text-xs transition-all" style={{background: "#7B61FF", color: "#fff"}}>
                  Contact Us
                </Link>
              </div>

              {/* Pro Monthly */}
              <div className="rounded-2xl p-5 relative" style={{background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.2)"}}>
                <div className="absolute -top-3 left-4 text-xs font-bold px-3 py-1 rounded-full" style={{background: "linear-gradient(90deg,#00D4FF,#7B61FF)"}}>POPULAR</div>
                <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Pro</div>
                <div className="text-xs text-white/30 mb-4">Monthly</div>
                <div className="mb-1"><span className="text-2xl font-black text-white">Contact Us</span></div>
                <p className="text-white/30 text-xs mb-5">/month</p>
                <div className="space-y-2 mb-6">
                  {INSTITUTE_PRO_FEATURES.slice(0, 7).map(f => (
                    <div key={f} className="flex items-start gap-2 text-xs text-white/60">
                      <div className="w-3 h-3 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{background: "rgba(0,212,255,0.3)"}}>
                        <div className="w-1 h-1 rounded-full" style={{background: "#00D4FF"}}/>
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
                <Link href="/login" className="block text-center py-2.5 rounded-xl font-semibold text-xs transition-all" style={{border: "1px solid rgba(0,212,255,0.4)", color: "#00D4FF"}}>
                  Contact Us
                </Link>
              </div>

              {/* Pro Annual */}
              <div className="rounded-2xl p-5" style={{background: "linear-gradient(135deg, rgba(0,212,255,0.1), rgba(123,97,255,0.1))", border: "1px solid rgba(0,212,255,0.3)"}}>
                <div className="text-xs font-bold text-white/40 uppercase tracking-widest mb-1">Pro</div>
                <div className="text-xs mb-4" style={{color: "#00D4FF"}}>Annual — Best Value</div>
                <div className="mb-1"><span className="text-2xl font-black text-white">Contact Us</span></div>
                <p className="text-white/30 text-xs mb-5">/year</p>
                <div className="space-y-2 mb-6">
                  {INSTITUTE_PRO_FEATURES.map(f => (
                    <div key={f} className="flex items-start gap-2 text-xs text-white/60">
                      <div className="w-3 h-3 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{background: "rgba(0,255,178,0.3)"}}>
                        <div className="w-1 h-1 rounded-full" style={{background: "#00FFB2"}}/>
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
                <Link href="/login" className="block text-center py-2.5 rounded-xl font-semibold text-xs transition-all" style={{background: "linear-gradient(90deg,#00D4FF,#7B61FF)", color: "#fff"}}>
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        )}

        <p className="text-center text-white/20 text-xs mt-8">All plans include free onboarding support. Contact us to set up your institute.</p>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const [showPricing, setShowPricing] = useState(false)

  return (
    <div className="min-h-screen text-white" style={{background: "linear-gradient(135deg, #060A12 0%, #0D1525 50%, #060A12 100%)"}}>
      {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}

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
          <button onClick={() => setShowPricing(true)} className="text-sm text-white/60 hover:text-white px-4 py-2 transition-all">Pricing</button>
          <Link href="/login" className="text-sm text-white/60 hover:text-white px-4 py-2 transition-all">Login</Link>
          <button onClick={() => setShowPricing(true)} className="text-sm font-semibold px-5 py-2.5 rounded-xl transition-all" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)"}}>Get Started</button>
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
          <button onClick={() => setShowPricing(true)} className="font-bold text-lg px-10 py-4 rounded-2xl transition-all shadow-2xl" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)", boxShadow: "0 0 40px rgba(0,212,255,0.3)"}}>
            Get Started
          </button>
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
            { title: "Adaptive AI Quiz", desc: "Questions adapt in real-time. Harder when you excel, targeted when you struggle.", color: "#00D4FF" },
            { title: "Past Paper Analysis", desc: "10+ years of GPAT papers analyzed. Know exactly which concepts appear most frequently.", color: "#7B61FF" },
            { title: "AI Doubt Solver", desc: "Ask any pharmacy question or upload your textbook image. Get instant expert explanations.", color: "#00FFB2" },
            { title: "Daily Current Affairs", desc: "Fresh pharmacy news daily with GPAT-relevant MCQs. Drug approvals, FDA updates.", color: "#00D4FF" },
            { title: "Concept Mastery Tracker", desc: "Track mastery across every concept. AI generates personalized lessons for weak areas.", color: "#7B61FF" },
            { title: "Institute Dashboard", desc: "Manage students, batches, track performance analytics, generate reports.", color: "#00FFB2" },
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
        <button onClick={() => setShowPricing(true)} className="inline-block font-bold text-xl px-12 py-5 rounded-2xl" style={{background: "linear-gradient(90deg, #00D4FF, #7B61FF)", boxShadow: "0 0 60px rgba(0,212,255,0.4)"}}>
          View Plans
        </button>
      </div>

      {/* Footer */}
      <div className="text-center py-8 text-white/20 text-sm" style={{borderTop: "1px solid rgba(255,255,255,0.05)"}}>
        NeuraTutor 2025 — Built for GPAT Aspirants across India
      </div>
    </div>
  )
}', [System.Text.Encoding]::UTF8)
