import React, { useEffect } from 'react'
import Nav from './Nav'
import MessageList from './MessageList'
import ChatInput from './ChatInput'
import { useDispatch, useSelector } from 'react-redux'
import getMessages from '../features/getMessages'
import { setArtifacts, setMessages } from '../redux/messageSlice'

function ChatArea({ onOpenDevelopers, onOpenGoogleLogin }) {
  const {selectedConversation}=useSelector(state=>state.conversation)
  const dispatch=useDispatch()
  useEffect(()=>{
  const getMesg=async () => {
    
    if(selectedConversation){
      if(selectedConversation.title=="New Chat")return;
      const data=await getMessages(selectedConversation?._id)
      console.log(data)
      const safeData = Array.isArray(data) ? data : []
      dispatch(setMessages(safeData))
      const latestArtifactMessage=[...safeData].reverse().find(msg=>msg.artifacts && msg.artifacts.length>0)
      dispatch(setArtifacts(latestArtifactMessage?.artifacts || []))
    }
    
  }

  getMesg()
  },[selectedConversation?._id])
  return (
    <div className='flex-1 flex flex-col min-w-0 bg-[#090b10]/95 relative'>
      <Nav onOpenDevelopers={onOpenDevelopers} onOpenGoogleLogin={onOpenGoogleLogin} />
      <MessageList/>
      <ChatInput/>
    </div>
  )
}

export default ChatArea
