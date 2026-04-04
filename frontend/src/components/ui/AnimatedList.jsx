import { motion } from 'framer-motion'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
}

const item = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 300, damping: 28 } },
}

export function AnimatedList({ children, className = '' }) {
  return (
    <motion.ul className={className} variants={container} initial="hidden" animate="show">
      {children}
    </motion.ul>
  )
}

export function AnimatedListItem({ children, className = '' }) {
  return (
    <motion.li variants={item} className={className}>
      {children}
    </motion.li>
  )
}
