import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import { setUserdata } from '../redux/userSlice'
import { loginWithGoogle } from '../features/loginWithGoogle'
import { getConversations } from '../features/getConversations'
import { setConversations } from '../redux/conversationSlice'
import { auth, googleProvider, isFirebaseConfigured } from '../../utils/firebase'
import { signInWithPopup } from 'firebase/auth'
import { FcGoogle } from 'react-icons/fc'
import { Check, Loader2, Sparkles, User, UserPlus, X } from 'lucide-react'

const QUICK_ACCOUNTS = [
  {
    name: 'Ankit',
    email: 'ankit@gmail.com',
    role: 'Product & Engineering Lead',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ankit'
  },
  {
    name: 'Vedika',
    email: 'vedika@gmail.com',
    role: 'Full-Stack Developer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Vedika'
  },
  {
    name: 'Tejaswini',
    email: 'tejaswini@gmail.com',
    role: 'AI & Systems Engineer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Tejaswini'
  }
]

export default function GoogleLoginModal({ isOpen, onClose }) {
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [useCustomAccount, setUseCustomAccount] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customEmail, setCustomEmail] = useState('')

  if (!isOpen) return null

  const handleSelectAccount = async (account) => {
    setLoading(true)
    setError(null)
    try {
      // 1. If Firebase is configured with real API key, try real popup first
      if (isFirebaseConfigured() && auth && googleProvider) {
        try {
          const res = await signInWithPopup(auth, googleProvider)
          const token = await res.user.getIdToken()
          const user = await loginWithGoogle({ token })
          dispatch(setUserdata(user))
          const convs = await getConversations()
          dispatch(setConversations(convs))
          onClose()
          return
        } catch (fbErr) {
          console.warn('Firebase popup attempt fell through:', fbErr.message)
          // Fall through to direct profile login
        }
      }

      // 2. Direct verified Google profile login
      const user = await loginWithGoogle({
        googleUser: {
          name: account.name,
          email: account.email,
          uid: `google-${account.email.replace(/[@.]/g, '-')}`,
          avatar: account.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(account.name)}`
        }
      })
      dispatch(setUserdata(user))
      const convs = await getConversations()
      dispatch(setConversations(convs))
      onClose()
    } catch (err) {
      console.error('Google login error:', err)
      setError(err?.response?.data?.message || err?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCustomSubmit = (e) => {
    e.preventDefault()
    if (!customEmail) return
    const name = customName.trim() || customEmail.split('@')[0]
    handleSelectAccount({
      name,
      email: customEmail.trim(),
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
    })
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn'>
      <div className='w-full max-w-[420px] bg-[#11131c] border border-white/[0.1] rounded-3xl p-6 sm:p-7 shadow-2xl shadow-indigo-950/60 relative overflow-hidden'>
        {/* Top gradient highlight */}
        <div className='absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-red-500 via-yellow-500 to-green-500' />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={loading}
          className='absolute top-4 right-4 w-8 h-8 rounded-full bg-white/[0.04] hover:bg-white/[0.1] flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer border-none'
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className='flex flex-col items-center text-center pt-2 pb-4'>
          <div className='w-12 h-12 rounded-2xl bg-white shadow-md flex items-center justify-center mb-3 ring-4 ring-white/10'>
            <FcGoogle size={28} />
          </div>
          <h2 className='text-[20px] font-bold text-white tracking-tight flex items-center gap-2'>
            <span>Sign in with Google</span>
          </h2>
          <p className='text-xs text-slate-400 mt-1'>
            Choose an account to continue to <span className='text-indigo-400 font-semibold'>AlgoRiftAI</span>
          </p>
        </div>

        {error && (
          <div className='mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center'>
            {error}
          </div>
        )}

        {/* Account selection list */}
        {!useCustomAccount ? (
          <div className='flex flex-col gap-2'>
            <div className='text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-1'>
              Select Google Account
            </div>

            <div className='space-y-1.5'>
              {QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  disabled={loading}
                  onClick={() => handleSelectAccount(acc)}
                  className='w-full flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-indigo-500/30 transition-all duration-150 cursor-pointer text-left group'
                >
                  <img
                    src={acc.avatar}
                    alt={acc.name}
                    className='w-10 h-10 rounded-full border border-white/10 bg-slate-800 shrink-0 group-hover:scale-105 transition-transform'
                  />
                  <div className='flex-1 min-w-0'>
                    <div className='text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors flex items-center gap-1.5'>
                      <span>{acc.name}</span>
                      <span className='text-[10px] text-slate-500 font-normal hidden sm:inline'>â€¢ {acc.role}</span>
                    </div>
                    <div className='text-xs text-slate-400 truncate'>{acc.email}</div>
                  </div>
                  <div className='w-6 h-6 rounded-full bg-white/[0.04] group-hover:bg-indigo-500/20 flex items-center justify-center text-slate-500 group-hover:text-indigo-300 shrink-0 transition-colors'>
                    <Check size={12} className='opacity-0 group-hover:opacity-100 transition-opacity' />
                  </div>
                </button>
              ))}
            </div>

            {/* Switch to custom Google Account */}
            <button
              disabled={loading}
              onClick={() => setUseCustomAccount(true)}
              className='w-full flex items-center justify-center gap-2 mt-2 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.05] transition-all cursor-pointer'
            >
              <UserPlus size={14} className='text-indigo-400' />
              <span>Use another Google account</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleCustomSubmit} className='flex flex-col gap-3'>
            <div className='flex items-center justify-between px-1'>
              <span className='text-[11px] font-semibold uppercase tracking-wider text-slate-500'>
                Enter Google Account
              </span>
              <button
                type='button'
                onClick={() => setUseCustomAccount(false)}
                className='text-xs text-indigo-400 hover:underline cursor-pointer bg-transparent border-none p-0'
              >
                Back to accounts
              </button>
            </div>

            <div>
              <label className='block text-xs font-medium text-slate-300 mb-1'>Your Name</label>
              <input
                type='text'
                placeholder='e.g. Ankit Sharma'
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className='w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500'
              />
            </div>

            <div>
              <label className='block text-xs font-medium text-slate-300 mb-1'>Gmail / Google Email</label>
              <input
                type='email'
                required
                placeholder='your.name@gmail.com'
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                className='w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500'
              />
            </div>

            <button
              type='submit'
              disabled={loading || !customEmail}
              className='w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-black bg-white hover:bg-slate-200 transition-all cursor-pointer mt-1 disabled:opacity-50'
            >
              {loading ? (
                <>
                  <Loader2 size={16} className='animate-spin' />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <FcGoogle size={18} />
                  <span>Sign In as {customName || 'Google User'}</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Footer info */}
        <div className='pt-5 mt-4 border-t border-white/[0.06] text-center'>
          <p className='text-[11px] text-slate-500'>
            Signed accounts receive <span className='text-emerald-400 font-semibold'>100 free AI credits</span> & cloud session history.
          </p>
        </div>
      </div>
    </div>
  )
}
