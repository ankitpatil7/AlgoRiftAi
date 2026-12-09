import { ExternalLink, MessageSquare, Sparkles, Users, Zap } from 'lucide-react'
import React from 'react'
import { useSelector } from 'react-redux'
import { FcGoogle } from 'react-icons/fc'
import { FaGithub } from 'react-icons/fa'

function Nav({ onOpenDevelopers, onOpenGoogleLogin }) {
  const { selectedConversation } = useSelector(state => state.conversation)
  const { messages } = useSelector(state => state.message)
  const { userData } = useSelector(state => state.user)

  const isGuest = !userData || userData.name === "Guest User" || userData.email?.includes("algoriftai.local")

  const handleOpenDevelopers = () => {
    if (onOpenDevelopers) {
      onOpenDevelopers()
    } else {
      window.open('/#/developers', '_blank')
    }
  }

  return (
    <div className='h-14 flex items-center justify-between px-4 sm:px-6 border-b border-white/[0.07] bg-[#090b10]/80 backdrop-blur-md z-30 shrink-0'>
      {/* Left side: Conversation Info or Default App Name */}
      <div className='flex items-center gap-2.5 min-w-0'>
        <div className='flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0'>
          <MessageSquare size={14} />
        </div>
        <div className='text-[13px] sm:text-[14px] font-semibold text-slate-200 truncate tracking-tight'>
          {selectedConversation?.title || "AlgoRiftAI Workspace"}
        </div>
        {selectedConversation && (
          <div className='hidden sm:inline-flex text-[10px] font-medium text-slate-500 bg-white/[0.04] border border-white/[0.06] px-2 py-0.5 rounded-full'>
            {messages?.length || 0} msgs
          </div>
        )}
      </div>

      {/* Right side: Google Login, Developers Button & Credits */}
      <div className='flex items-center gap-2 sm:gap-3'>
        {/* Sign in with Google Button (for Guest or not logged in) */}
        {isGuest ? (
          <button
            onClick={onOpenGoogleLogin}
            className='flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-black text-xs font-semibold transition-all duration-150 cursor-pointer shadow-sm hover:shadow hover:scale-[1.02] active:scale-[0.98]'
            title='Sign in with your Google account'
          >
            <FcGoogle size={16} />
            <span>Sign in with Google</span>
          </button>
        ) : (
          <div
            onClick={onOpenGoogleLogin}
            title={`Signed in as ${userData.name} (${userData.email}). Click to switch account.`}
            className='flex items-center gap-2 px-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all cursor-pointer'
          >
            <img
              src={userData.avatar}
              alt={userData.name}
              className='w-5 h-5 rounded-full border border-indigo-500/40 object-cover'
            />
            <span className='text-xs font-medium text-slate-200 hidden sm:inline'>{userData.name}</span>
            <FcGoogle size={13} className='shrink-0' />
          </div>
        )}

        {/* GitHub Repo Button */}
        <a
          href='https://github.com/ankitpatil7/AlgoRiftAi'
          target='_blank'
          rel='noopener noreferrer'
          className='flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.1] hover:border-white/[0.22] transition-all duration-200 text-xs font-semibold cursor-pointer no-underline'
          title='View AlgoRiftAI on GitHub'
        >
          <FaGithub size={14} />
          <span className='hidden sm:inline'>GitHub</span>
          <ExternalLink size={11} className='text-slate-400 hidden md:inline' />
        </a>

        {/* Developers Page Button */}
        <button
          onClick={handleOpenDevelopers}
          className='flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-pink-500/15 hover:from-indigo-500/25 hover:via-purple-500/25 hover:to-pink-500/25 text-indigo-200 hover:text-white border border-indigo-500/30 hover:border-indigo-500/50 transition-all duration-200 text-xs font-semibold cursor-pointer shadow-sm shadow-indigo-950/30'
          title="Meet the team: Vedika, Tejaswini, Ankit"
        >
          <Users size={14} className="text-indigo-400" />
          <span>Developers</span>
          <ExternalLink size={11} className="text-indigo-400/80 hidden sm:inline" />
        </button>

        {/* User Credits Pill */}
        {userData && (
          <div className='hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[11px] font-medium text-slate-400'>
            <Zap size={11} className="text-amber-400" />
            <span>{userData.credits ?? 100} credits</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default Nav
