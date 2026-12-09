import React, { useEffect, useState } from 'react'
import Home from './pages/Home'
import Developers from './pages/Developers'
import getCurrentUser from './features/getCurrentUser'
import { useDispatch } from 'react-redux'
import { setUserdata } from './redux/userSlice'
import SplashLoader from './components/SplashLoader'
import { AnimatePresence } from 'motion/react'

function App() {
  const dispatch = useDispatch()
  const [showSplash, setShowSplash] = useState(true)
  const [currentView, setCurrentView] = useState(() => {
    return window.location.hash === '#/developers' || window.location.pathname === '/developers' ? 'developers' : 'chat'
  })

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#/developers' || window.location.pathname === '/developers') {
        setCurrentView('developers')
      } else {
        setCurrentView('chat')
      }
    }

    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('popstate', handleHashChange)
    return () => {
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('popstate', handleHashChange)
    }
  }, [])

  useEffect(() => {
    const getUser = async () => {
      const data = await getCurrentUser()
      dispatch(setUserdata(data))
    }
    getUser()
  }, [dispatch])

  const navigateTo = (view) => {
    if (view === 'developers') {
      window.location.hash = '/developers'
    } else {
      window.location.hash = ''
    }
    setCurrentView(view)
  }

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashLoader onComplete={() => setShowSplash(false)} />}
      </AnimatePresence>

      {currentView === 'developers' ? (
        <Developers onBack={() => navigateTo('chat')} />
      ) : (
        <Home onOpenDevelopers={() => navigateTo('developers')} />
      )}
    </>
  )
}

export default App
