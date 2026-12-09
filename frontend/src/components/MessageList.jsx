import React, { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import MessageBubble from './MessageBubble'
import LoadingAnimation from './LoadingAnimation'
import { Code2, FileText, ImageIcon, MessageSquare, Presentation, Sparkles, Terminal, Zap } from 'lucide-react'
import { setPromptInput } from '../redux/messageSlice'
import { motion } from 'motion/react'

function MessageList() {
    const { selectedConversation } = useSelector(state => state.conversation)
    const { messages, isLoading } = useSelector(state => state.message)
    const bottemRef = useRef(null)
    const dispatch = useDispatch()
   
    useEffect(() => {
        requestAnimationFrame(() => {
            bottemRef?.current?.scrollIntoView({
                behavior: "smooth",
                block: "end"
            })
        })
    }, [messages?.length, isLoading])

    const suggestions = [
      {
        icon: Code2,
        label: "Coding Agent",
        color: "from-blue-500/20 to-indigo-500/20 text-indigo-400 border-indigo-500/30",
        prompt: "Build an interactive todo app with filters and local storage"
      },
      {
        icon: ImageIcon,
        label: "Vision Agent",
        color: "from-purple-500/20 to-pink-500/20 text-pink-400 border-pink-500/30",
        prompt: "Photorealistic futuristic cyberpunk city with neon reflections in 8k"
      },
      {
        icon: Presentation,
        label: "PPT Agent",
        color: "from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30",
        prompt: "Create an AI startup pitch deck with 4 key slides"
      },
      {
        icon: FileText,
        label: "PDF Agent",
        color: "from-emerald-500/20 to-teal-500/20 text-teal-400 border-teal-500/30",
        prompt: "Generate an executive report on multi-agent AI architecture"
      }
    ]

    return (
      <div className='flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
        
        {messages.length === 0 || !selectedConversation ? (
          <div className="min-h-full flex flex-col items-center justify-center gap-7 text-center py-8 max-w-2xl mx-auto">
            {/* Glowing Hero Icon */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className='relative'
            >
              <div className='w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-[2px] shadow-2xl shadow-indigo-500/30'>
                <div className='w-full h-full rounded-[22px] bg-[#0c0e15] flex items-center justify-center text-white'>
                  <Sparkles size={28} className="text-indigo-400 animate-pulse" />
                </div>
              </div>
              <div className='absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-indigo-600 border-2 border-[#090b10] flex items-center justify-center text-white text-[10px] font-bold'>
                AI
              </div>
            </motion.div>

            {/* Title & Tagline */}
            <div className='flex flex-col gap-2 max-w-lg'>
              <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2'>
                <span>Welcome to</span>
                <span className='bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent'>
                  AlgoRiftAI
                </span>
              </h1>
              <p className='text-xs sm:text-sm text-slate-400 leading-relaxed'>
                Autonomous multi-agent workspace with live code generation, interactive previews, presentations, documents, and vision.
              </p>
            </div>

            {/* Interactive Capability Cards */}
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-2'>
              {suggestions.map((item, i) => {
                const Icon = item.icon
                return (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => dispatch(setPromptInput(item.prompt))}
                    className='flex items-start gap-3 p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-indigo-500/30 text-left transition-all duration-200 cursor-pointer group shadow-sm'
                  >
                    <div className={`p-2 rounded-xl bg-gradient-to-br ${item.color} border shrink-0 mt-0.5 group-hover:scale-110 transition-transform`}>
                      <Icon size={16} />
                    </div>
                    <div className='flex flex-col gap-0.5 min-w-0'>
                      <span className='text-[11px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-indigo-300 transition-colors'>
                        {item.label}
                      </span>
                      <span className='text-xs font-medium text-slate-300 group-hover:text-white transition-colors line-clamp-2 leading-snug'>
                        {item.prompt}
                      </span>
                    </div>
                  </motion.button>
                )
              })}
            </div>

            <div className='text-[11px] text-slate-600 flex items-center gap-1.5 pt-2'>
              <Zap size={12} className="text-amber-400/80" />
              <span>Choose any suggestion above or enter your prompt below</span>
            </div>
          </div>
        ) : (
          <div className='space-y-6 max-w-4xl mx-auto'>
            {messages?.map((msg, i) => (
              <div key={i}>
                <MessageBubble role={msg?.role} content={msg?.content} images={msg.images || []} /> 
              </div>
            ))}

            {isLoading && <LoadingAnimation />}
          </div>
        )}
        <div ref={bottemRef} />
      </div>
    )
}

export default MessageList
