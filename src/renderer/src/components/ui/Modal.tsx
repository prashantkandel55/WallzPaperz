import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

export function Modal(props: {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  className?: string
}): JSX.Element | null {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!props.open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') props.onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [props.open, props.onClose])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {props.open && (
        <>
          <motion.div
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm"
            onClick={props.onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={reduce ? false : { y: '100%' }}
            animate={{ y: 0 }}
            exit={reduce ? undefined : { y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className={`fixed inset-x-0 bottom-0 z-[201] mx-auto max-h-[92vh] max-w-6xl rounded-t-3xl border border-lux-border bg-lux-bg-2 shadow-modal ${props.className ?? ''}`}
          >
            {props.children}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
