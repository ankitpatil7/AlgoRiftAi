import React, { useState } from 'react'
import api from '../../utils/axios'
import { FcGoogle } from "react-icons/fc";
import { useDispatch, useSelector } from 'react-redux';
import { setUserdata } from '../redux/userSlice';
import SideBar from '../components/SideBar';
import ChatArea from '../components/ChatArea';
import Artifact from '../components/Artifact';
import GoogleLoginModal from '../components/GoogleLoginModal';

function Home({ onOpenDevelopers }) {
    const { userData } = useSelector(state => state.user)
    const [showGoogleModal, setShowGoogleModal] = useState(false)
    const [guestLoading, setGuestLoading] = useState(false)
    const [guestError, setGuestError] = useState("")
    const dispatch = useDispatch()

    const guestLogin = async () => {
        setGuestLoading(true)
        setGuestError("")
        try {
            const { data } = await api.post("/api/auth/guest-login")
            if (data && typeof data === "object" && !Array.isArray(data)) {
                dispatch(setUserdata(data))
            } else {
                setGuestError("Invalid response from auth server. Check VITE_SERVER_URL.")
            }
        } catch (error) {
            console.log(error)
            setGuestError(
                error?.response?.data?.message ||
                error?.message ||
                "Unable to connect to backend server. Ensure VITE_SERVER_URL is configured."
            )
        } finally {
            setGuestLoading(false)
        }
    }

    const openGoogleLogin = () => {
        setShowGoogleModal(true)
    }

    return (
        <div className='h-screen flex bg-[#08090d] text-white overflow-hidden relative selection:bg-indigo-500/30'>
            {/* Background ambient lighting */}
            <div className='absolute top-[-15%] left-[25%] w-[600px] h-[600px] rounded-full bg-indigo-600/[0.07] blur-[150px] pointer-events-none' />
            <div className='absolute bottom-[-15%] right-[20%] w-[500px] h-[500px] rounded-full bg-purple-600/[0.06] blur-[150px] pointer-events-none' />

            <SideBar onOpenDevelopers={onOpenDevelopers} onOpenGoogleLogin={openGoogleLogin} />
            <ChatArea onOpenDevelopers={onOpenDevelopers} onOpenGoogleLogin={openGoogleLogin} />
            <Artifact />

            {/* Google Login Modal */}
            <GoogleLoginModal
                isOpen={showGoogleModal}
                onClose={() => setShowGoogleModal(false)}
            />

            {!userData && (
                <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4'>
                    <div className='w-full max-w-[360px] bg-gradient-to-b from-[#131622] to-[#0d0f17] border border-white/[0.1] rounded-2xl p-7 flex flex-col gap-5 shadow-2xl shadow-indigo-950/40 relative overflow-hidden'>
                        <div className='absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500' />
                        
                        <div className='flex flex-col gap-1.5'>
                            <div className='inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400'>
                                <span className='w-2 h-2 rounded-full bg-indigo-400 animate-pulse' />
                                AlgoRiftAI Intelligence
                            </div>
                            <h2 className='text-[19px] font-bold text-slate-100 tracking-tight'>Welcome to AlgoRiftAI</h2>
                            <p className='text-[13px] text-slate-400 leading-relaxed'>Sign in to save your conversation history, or continue instantly as a guest.</p>
                        </div>

                        {guestError && (
                            <div className='p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs leading-relaxed'>
                                {guestError}
                            </div>
                        )}

                        <div className='flex flex-col gap-2.5 pt-1'>
                            <button
                                className='w-full flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-semibold text-black bg-white hover:bg-slate-200 transition-all duration-150 cursor-pointer shadow-sm'
                                onClick={openGoogleLogin}
                            >
                                <FcGoogle size={18} />
                                Continue With Google
                            </button>
                            <button
                                disabled={guestLoading}
                                className='w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-slate-200 bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] transition-all duration-150 cursor-pointer disabled:opacity-50'
                                onClick={guestLogin}
                            >
                                {guestLoading ? "Connecting..." : "Continue as Guest"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Home
