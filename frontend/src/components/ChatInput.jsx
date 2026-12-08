import { Code2, FileText, Globe, ImageIcon, MessageSquare, Mic, MicOff, Paperclip, Presentation, Send, X, Zap } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import sendMessage from '../features/sendMessage'
import { useDispatch, useSelector } from 'react-redux'
import { addMessage, setArtifacts, setIsLoading, setMessages, setPromptInput } from '../redux/messageSlice'
import { createConversation } from '../features/createConversation'
import { addConversation, setConvTitle, setSelectedConversation } from '../redux/conversationSlice'
import { updateConversation } from '../features/updateConversation'
import { useRef } from 'react'


function ChatInput() {
  const [value, setValue] = useState("")
  const [selectedAgent, setSelectedAgent] = useState("Auto")
  const { selectedConversation } = useSelector(state => state.conversation)
  const { messages, isLoading, promptInput } = useSelector(state => state.message)
  const [selectedFile, setSelectedFile] = useState(null)
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)
  const fileRef = useRef(null)
  const dispatch = useDispatch()

  useEffect(() => {
    if (promptInput) {
      setValue(promptInput)
      dispatch(setPromptInput(""))
    }
  }, [promptInput, dispatch])


  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition()
    recognition.lang = "en-US"
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = ""

      for (let index = event.resultIndex; index < event.results.length; index++) {

        transcript += event.results[index][0].transcript
      }
      setValue(transcript)
    }

    recognition.onend = () => {
      setListening(false)
    }

    recognitionRef.current = recognition
  }, [])

  const toggleMic = () => {
    if (!recognitionRef.current) {
      alert("speech recognition not supported")
    }
    if (listening) {
      recognitionRef.current.stop()
      setListening(false)
    } else {
      recognitionRef.current.start()
      setListening(true)
    }

  }








  const handleSendMessage = async () => {
    if (!value.trim() && !selectedFile) return;

    const promptText = value.trim()
    dispatch(setIsLoading(true))
    setValue("")
    dispatch(addMessage({ role: "user", content: promptText }))

    try {
      let conversation = selectedConversation
      if (!conversation || !conversation._id) {
        try {
          const conv = await createConversation()
          if (conv && conv._id) {
            dispatch(setSelectedConversation(conv))
            dispatch(addConversation(conv))
            conversation = conv
          }
        } catch (convErr) {
          console.warn("createConversation warning:", convErr)
        }
      }

      if (conversation?.title === "New Chat") {
        try {
          await updateConversation({ id: conversation?._id, title: promptText })
          dispatch(setConvTitle({ conversationId: conversation?._id, title: promptText.slice(0, 40) }))
        } catch (titleErr) {
          console.warn("updateConversation warning:", titleErr)
        }
      }

      const formData = new FormData()
      formData.append("prompt", promptText)
      if (conversation?._id) {
        formData.append("conversationId", conversation._id)
      }
      formData.append("agent", (selectedAgent || "auto").toLowerCase())
      if (selectedFile) {
        formData.append("file", selectedFile)
      }

      setSelectedFile(null)
      const data = await sendMessage(formData)

      if (data) {
        dispatch(setArtifacts(data.artifacts || []))
        dispatch(addMessage({ role: "assistant", content: data.answer || "No response received.", images: data.images || [] }))
      }
    } catch (err) {
      console.error("handleSendMessage error:", err)
      dispatch(addMessage({ role: "assistant", content: `Error: ${err?.message || "An error occurred while sending your message. Please try again."}` }))
    } finally {
      dispatch(setIsLoading(false))
    }
  }

  const agents = [
    {
      id: "auto",
      icon: Zap,
      label: "Auto"
    },

    {
      id: "chat",
      icon: MessageSquare,
      label: "Chat"
    },

    {
      id: "coding",
      icon: Code2,
      label: "Coding"
    },

    {
      id: "pdf",
      icon: FileText,
      label: "PDF"
    },

    {
      id: "ppt",
      icon: Presentation,
      label: "PPT"
    },

    {
      id: "vision",
      icon: ImageIcon,
      label: "Vision"
    },

    {
      id: "search",
      icon: Globe,
      label: "Search"
    }

  ]

  return (
    <div className='w-full px-3 sm:px-6 py-4 border-t border-white/[0.07] bg-[#090b10]/90 backdrop-blur-md'>
      <div className='max-w-4xl mx-auto flex flex-col gap-2.5 bg-gradient-to-b from-[#11141e]/90 to-[#0e1017]/90 border border-white/[0.08] focus-within:border-indigo-500/40 focus-within:shadow-[0_0_30px_-5px_rgba(99,102,241,0.25)] rounded-2xl p-4 transition-all duration-200'>

        <div className='flex w-full gap-1.5 sm:gap-2 flex-wrap items-center'>
          {agents.map((agent) => {
            const isActive = selectedAgent === agent.label
            const Icon = agent.icon
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => setSelectedAgent(agent.label)}
                className={`
                  cursor-pointer
                  inline-flex
                  items-center
                  gap-1.5
                  px-3
                  py-1.5
                  rounded-xl
                  text-[11.5px]
                  font-semibold
                  border
                  transition-all
                  duration-150
                  ${isActive
                    ? "bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 text-white border-indigo-400/40 shadow-sm shadow-indigo-500/30 scale-102"
                    : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/[0.07] hover:text-slate-200"
                  }
                `}>

                <Icon size={14}
                  className={
                    isActive
                      ? "text-white"
                      : "text-slate-500"
                  } />

                {agent.label}

              </button>
            )

          })}
        </div>

        {
          selectedFile && <div className='my-3'>

            <div className='inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2'>
              {
                selectedFile?.type === "application/pdf" ? <FileText size={16}

                  className="text-red-400"
                /> : selectedFile.type.startsWith("image/") && <img src={URL.createObjectURL(selectedFile)} className="h-10 w-10 rounded-xl object-cover mt-3"
                />
              }

              <div>
                <p className='text-xs text-white'>
                  {selectedFile?.name}
                </p>
                <p className='text-[10px] text-slate-500'>
                  {Math.ceil(selectedFile.size)}KB
                </p>

              </div>
              <button className='ml-2' onClick={() => { setSelectedFile(null); fileRef.current.value = "" }}><X size={14} className='text-slate-500 hover:text-white' /></button>
            </div>


          </div>
        }


        <textarea
          placeholder='Ask Anything...'
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSendMessage()
            }
          }}
          value={value}
          className="w-full bg-transparent outline-none resize-none text-[14px] text-slate-200 placeholder:text-slate-600 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden disabled:opacity-50"
          rows={3}
        />
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-1'>

            <input type="file" accept='.pdf,image/*' hidden ref={fileRef} onChange={(e) => {
              const file = e.target.files[0]
              if (file) {
                setSelectedFile(file)
              }
            }} />

            <button className='flex items-center justify-center w-8 h-8 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/[0.05] border border-transparent hover:border-white/[0.06] transition-all duration-150 bg-transparent cursor-pointer' onClick={() => fileRef.current.click()}>
              <Paperclip size={16} />
            </button>
            <button
              onClick={toggleMic}
              className={`flex items-center justify-center w-8 h-8 rounded-lg  transition-all duration-150 cursor-pointer ${listening ?"bg-red-500 text-white":"text-slate-600 hover:bg-white/[0.05]" }`}>
             {listening?<Mic size={16} />:<MicOff size={16}/>} 
            </button>
          </div>
          <button
            disabled={!value.trim() || isLoading}
            onClick={handleSendMessage}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border-none cursor-pointer transition-all duration-150 ${value.trim() && !isLoading ? "bg-linear-to-br from-indigo-500 to-violet-700 hover:opacity-90 text-white" : "bg-white/[0.05] text-slate-600 cursor-not-allowed"}`}>
          <Send size={15} />
        </button>
      </div>
    </div>
    </div >
  )
}

export default ChatInput
