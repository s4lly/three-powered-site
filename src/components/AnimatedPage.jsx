import { motion as Motion } from 'framer-motion'

const variantsByOrigin = {
  bottom: {
    initial: { opacity: 0, y: 80 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -40 },
  },
  top: {
    initial: { opacity: 0, y: -80 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 40 },
  },
  topLeft: {
    initial: { opacity: 0, x: -80, y: -40 },
    animate: { opacity: 1, x: 0, y: 0 },
    exit: { opacity: 0, x: 40, y: 40 },
  },
  topRight: {
    initial: { opacity: 0, x: 80, y: -40 },
    animate: { opacity: 1, x: 0, y: 0 },
    exit: { opacity: 0, x: -40, y: 40 },
  },
  bottomRight: {
    initial: { opacity: 0, x: 80, y: 80 },
    animate: { opacity: 1, x: 0, y: 0 },
    exit: { opacity: 0, x: -40, y: -40 },
  },
  bottomLeft: {
    initial: { opacity: 0, x: -80, y: 80 },
    animate: { opacity: 1, x: 0, y: 0 },
    exit: { opacity: 0, x: 40, y: -40 },
  },
}

export default function AnimatedPage({ children, origin = 'bottom', className }) {
  const variants = variantsByOrigin[origin] || variantsByOrigin.bottom

  return (
    <Motion.div
      className={className}
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.5, ease: 'easeInOut' }}
    >
      {children}
    </Motion.div>
  )
}


