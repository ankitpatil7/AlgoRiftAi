import React from 'react'
import { ArrowLeft, Code2, Cpu, ExternalLink, Globe, Heart, Layers, Sparkles, Terminal, Users, Zap } from 'lucide-react'
import { motion } from 'motion/react'

function Developers({ onBack }) {
  const team = [
    {
      name: "Vedika",
      role: "AI Systems & Intelligence Lead",
      tagline: "Architect of the Multi-Agent Routing & LangGraph Pipelines",
      color: "from-fuchsia-500 via-pink-500 to-rose-500",
      accentBg: "bg-pink-500/10",
      accentBorder: "border-pink-500/20",
      accentText: "text-pink-400",
      avatarSeed: "Vedika",
      badge: "AI & LangGraph Specialist",
      bio: "Spearheaded the development of the autonomous multi-agent graph architecture, intelligent intent classification, and tool-augmented LLM reasoning pipelines that power AlgoRiftAI's natural conversations.",
      skills: ["LangGraph", "LangChain", "Groq LPU", "Gemini API", "Prompt Engineering", "Multi-Agent State"]
    },
    {
      name: "Tejaswini",
      role: "Backend & Distributed Systems Lead",
      tagline: "Builder of Scalable Microservices, Redis Caches & Gateway",
      color: "from-cyan-400 via-teal-500 to-emerald-500",
      accentBg: "bg-teal-500/10",
      accentBorder: "border-teal-500/20",
      accentText: "text-teal-400",
      avatarSeed: "Tejaswini",
      badge: "Core Systems Architect",
      bio: "Engineered the high-throughput API gateway, low-latency Redis session & rate-limiting infrastructure, resilient microservice isolation, and secure cross-service authentication protocols.",
      skills: ["Node.js", "Express Gateway", "Redis Caching", "Docker Compose", "MongoDB", "REST Microservices"]
    },
    {
      name: "Ankit",
      role: "Frontend & Product Experience Lead",
      tagline: "Creator of the Modern UI/UX & Live Monaco Artifact Engine",
      color: "from-indigo-500 via-blue-500 to-cyan-500",
      accentBg: "bg-indigo-500/10",
      accentBorder: "border-indigo-500/20",
      accentText: "text-indigo-400",
      avatarSeed: "Ankit",
      badge: "Frontend & Artifact Architect",
      bio: "Crafted the state-of-the-art interactive workspace, integrating live Monaco code editing with instant sandboxed iframe previews, Redux state management, and refined dark-mode aesthetics.",
      skills: ["React 19", "Redux Toolkit", "Monaco Editor", "Tailwind CSS", "Motion Animations", "Full-Stack Dev"]
    }
  ]

  const stats = [
    { label: "Autonomous Agents", value: "6+", icon: Cpu, desc: "Chat, Coding, Vision, PDF, PPT, Search" },
    { label: "Memory Latency", value: "<15ms", icon: Zap, desc: "Redis-backed persistent memory cache" },
    { label: "Microservices", value: "5 Services", icon: Layers, desc: "Gateway, Auth, Chat, Agent, Billing" },
    { label: "Interactive Code", value: "100%", icon: Terminal, desc: "Instant sandboxed browser code execution" }
  ]

  return (
    <div className='min-h-screen w-full bg-[#08090d] text-white flex flex-col relative overflow-x-hidden selection:bg-indigo-500/30'>
      {/* Background Ambient Glows */}
      <div className='absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[140px] pointer-events-none' />
      <div className='absolute top-[30%] right-[-5%] w-[450px] h-[450px] rounded-full bg-fuchsia-600/10 blur-[150px] pointer-events-none' />
      <div className='absolute bottom-[-10%] left-[10%] w-[550px] h-[550px] rounded-full bg-teal-600/10 blur-[160px] pointer-events-none' />

      {/* Header Navigation */}
      <header className='sticky top-0 z-40 h-16 px-6 sm:px-10 border-b border-white/[0.08] bg-[#08090d]/80 backdrop-blur-xl flex items-center justify-between'>
        <button
          onClick={onBack ? onBack : () => { window.location.hash = ""; window.location.reload(); }}
          className='flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white border border-white/[0.08] transition-all duration-200 text-xs sm:text-sm font-medium cursor-pointer'
        >
          <ArrowLeft size={16} />
          <span>Back to AlgoRiftAI</span>
        </button>

        <div className='flex items-center gap-2'>
          <div className='w-2 h-2 rounded-full bg-emerald-400 animate-pulse' />
          <span className='text-xs font-medium text-slate-400 hidden sm:inline'>Development Team</span>
          <div className='px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/15 border border-indigo-500/30 text-indigo-300'>
            AlgoRiftAI v2.0
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className='flex-1 max-w-6xl w-full mx-auto px-6 sm:px-10 py-12 sm:py-16 flex flex-col gap-14 relative z-10'>
        <div className='text-center flex flex-col items-center gap-4 max-w-3xl mx-auto'>
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className='inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-pink-500/15 border border-white/10 text-xs font-semibold text-indigo-300'
          >
            <Sparkles size={14} className="text-indigo-400" />
            Engineering & Product Architects
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className='text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white'
          >
            Meet the Minds Behind <span className='bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent'>AlgoRiftAI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className='text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl'
          >
            Created with passion by <strong className='text-white'>Vedika</strong>, <strong className='text-white'>Tejaswini</strong>, and <strong className='text-white'>Ankit</strong> â€” building the next generation of autonomous multi-agent intelligence and interactive development workspaces.
          </motion.p>
        </div>

        {/* Team Cards Grid */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8'>
          {team.map((member, i) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.15 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className='group relative rounded-2xl bg-gradient-to-b from-[#131722]/90 to-[#0e111a]/90 border border-white/[0.08] hover:border-white/[0.2] p-6 sm:p-7 flex flex-col justify-between backdrop-blur-xl shadow-xl transition-all duration-300'
            >
              {/* Top Accent Gradient Line */}
              <div className={`absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r ${member.color} opacity-60 group-hover:opacity-100 transition-opacity rounded-full`} />

              <div className='flex flex-col gap-5'>
                {/* Avatar and Badges */}
                <div className='flex items-start justify-between'>
                  <div className='relative'>
                    <div className={`w-18 h-18 rounded-2xl p-[2px] bg-gradient-to-br ${member.color} shadow-lg shadow-black/40`}>
                      <img
                        src={`https://api.dicebear.com/7.x/bottts/svg?seed=${member.avatarSeed}&scale=90`}
                        alt={member.name}
                        className='w-full h-full rounded-[14px] bg-[#0b0e14] object-cover'
                      />
                    </div>
                    <div className='absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0e111a] flex items-center justify-center' title="Active Core Contributor">
                      <div className='w-1.5 h-1.5 rounded-full bg-white' />
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold tracking-wide ${member.accentBg} ${member.accentBorder} ${member.accentText} border`}>
                    {member.badge}
                  </span>
                </div>

                {/* Name & Titles */}
                <div>
                  <h3 className='text-xl sm:text-2xl font-bold text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-white group-hover:to-slate-300 transition-all'>
                    {member.name}
                  </h3>
                  <p className='text-xs sm:text-sm font-semibold text-indigo-400 mt-0.5'>
                    {member.role}
                  </p>
                  <p className='text-xs text-slate-500 mt-1 italic'>
                    "{member.tagline}"
                  </p>
                </div>

                {/* Bio */}
                <p className='text-xs sm:text-[13px] text-slate-300/90 leading-relaxed'>
                  {member.bio}
                </p>

                {/* Tech Skills Pills */}
                <div>
                  <div className='text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-2'>
                    Specialized In
                  </div>
                  <div className='flex flex-wrap gap-1.5'>
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className='text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/[0.06] transition-colors'
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Card Footer */}
              <div className='mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-500'>
                <span className='flex items-center gap-1 font-medium'>
                  <Code2 size={13} className={member.accentText} /> AlgoRiftAI Core
                </span>
                <span className='text-[11px] text-slate-600'>Engineering</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* System Architecture Highlights */}
        <section className='rounded-3xl bg-gradient-to-b from-[#11141e]/80 to-[#0c0e15]/80 border border-white/[0.08] p-8 sm:p-10 relative overflow-hidden backdrop-blur-xl'>
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8'>
            <div>
              <div className='text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-1 flex items-center gap-1.5'>
                <Cpu size={14} /> System Architecture
              </div>
              <h2 className='text-2xl sm:text-3xl font-bold text-white tracking-tight'>
                Engineered for High Reliability & Speed
              </h2>
            </div>
            <div className='text-xs text-slate-400 max-w-sm'>
              Vedika, Tejaswini, and Ankit designed AlgoRiftAI around a decentralized microservice topology with dedicated agent graph nodes.
            </div>
          </div>

          <div className='grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6'>
            {stats.map((stat, idx) => {
              const Icon = stat.icon
              return (
                <div
                  key={idx}
                  className='rounded-2xl bg-white/[0.03] border border-white/[0.05] p-5 flex flex-col gap-2 hover:bg-white/[0.05] transition-all'
                >
                  <div className='w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-1'>
                    <Icon size={16} />
                  </div>
                  <div className='text-2xl sm:text-3xl font-extrabold text-white'>
                    {stat.value}
                  </div>
                  <div className='text-xs font-semibold text-slate-300'>
                    {stat.label}
                  </div>
                  <div className='text-[11px] text-slate-500 leading-snug'>
                    {stat.desc}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Footer */}
        <footer className='border-t border-white/[0.08] pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500'>
          <div className='flex items-center gap-2'>
            <span>Designed & Built with</span>
            <Heart size={13} className='text-rose-500 fill-rose-500' />
            <span>by <strong>Vedika</strong>, <strong>Tejaswini</strong>, and <strong>Ankit</strong></span>
          </div>

          <div className='flex items-center gap-4'>
            <button
              onClick={onBack ? onBack : () => { window.location.hash = ""; window.location.reload(); }}
              className='text-indigo-400 hover:text-indigo-300 underline font-medium cursor-pointer'
            >
              Open AI Workspace â†’
            </button>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default Developers
