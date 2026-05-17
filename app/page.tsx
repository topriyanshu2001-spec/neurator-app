"use client"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-black text-xl">N</div>
          <span className="text-xl font-bold">NeuraTutor</span>
        </div>
        <Link href="/login" className="bg-indigo-600 hover:bg-indigo-700 px-5 py-2 rounded-xl text-sm font-semibold transition-all">Login</Link>
      </nav>

      <div className="flex flex-col items-center justify-center text-center px-4 py-24">
        <div className="inline-block bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">AI-Powered GPAT Preparation</div>
        <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
          NIPER is No<br />
          <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">Longer a Dream</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-xl mb-10">NeuraTutor adapts to your weaknesses, generates targeted questions from past GPAT papers, and builds your mastery concept by concept.</p>
        <div className="flex gap-4 flex-wrap justify-center">
          <Link href="/login" className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3.5 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-indigo-500/25">Start Learning Free</Link>
          <Link href="/login" className="border border-white/20 hover:bg-white/10 px-8 py-3.5 rounded-2xl font-bold text-lg transition-all">Demo Login</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-8 pb-16 max-w-5xl mx-auto">
        {[
          { title: "Adaptive AI Quiz", desc: "Questions adapt to your level in real-time. Get harder when you excel, easier when you struggle." },
          { title: "Past Paper Analysis", desc: "10+ years of GPAT papers analyzed. Know exactly which concepts appear most frequently." },
          { title: "AI Doubt Solver", desc: "Ask any pharmacy question or upload your textbook image. Get instant expert explanations." },
          { title: "Current Affairs", desc: "Daily pharmacy news with GPAT-relevant MCQs. Stay updated with drug approvals and research." },
          { title: "Concept Mastery", desc: "Track your mastery across every concept. AI generates personalized lessons for weak areas." },
          { title: "Institute Dashboard", desc: "For coaching institutes — manage students, batches, and track performance analytics." },
        ].map(f => (
          <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-all">
            <h3 className="font-bold text-lg mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center py-8 border-t border-white/10 text-slate-500 text-sm">
        NeuraTutor 2025 - Built for GPAT Aspirants
      </div>
    </div>
  )
}