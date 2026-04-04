import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'
import Navbar from './Navbar'
import Chatbot from './Chatbot'
import AlertDock from './AlertDock'
import CursorGlow from './CursorGlow'

export default function LayoutShell() {
  const location = useLocation()

  return (
    <div className="relative min-h-screen flex bg-[var(--void)] text-[var(--text-primary)] overflow-x-hidden font-body">
      <CursorGlow />
      <Sidebar />
      <AlertDock />

      <div className="flex-1 w-0 min-w-0 min-[900px]:ml-72 min-h-screen relative z-10 flex flex-col">
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 18, scale: 0.992 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.992 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex flex-col"
          >
            <main className="flex-1 p-4 sm:p-6 lg:p-10 mt-20 pb-24 min-[900px]:pb-10">
              <Outlet />
            </main>

            <footer className="p-6 sm:p-8 text-center border-t border-[var(--border)] text-[var(--text-secondary)] text-[10px] font-medium tracking-[0.2em] uppercase max-[899px]:hidden">
              © 2026 RETINA COMMAND // SCREENING SUPPORT – NON-DIAGNOSTIC
              <div className="mt-2 text-[9px] lowercase font-display italic opacity-60">
                Offline-safe client cache · JWT · fetch API
              </div>
            </footer>
          </motion.div>
        </AnimatePresence>
      </div>
      <MobileNav />
      <Chatbot />
    </div>
  )
}
