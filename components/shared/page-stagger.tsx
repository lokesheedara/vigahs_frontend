"use client"

import * as React from "react"
import { motion, useReducedMotion, type Variants } from "framer-motion"

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}

/**
 * Wraps a page's top-level blocks so they settle in one-by-one on mount, giving
 * every page a consistent, premium entrance. Each direct child is auto-wrapped
 * as a stagger item, so a page only swaps its root `<div>` for `<PageStagger>`.
 * Honors `prefers-reduced-motion` (renders a plain div, no animation).
 */
export function PageStagger({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const reduce = useReducedMotion()

  if (reduce) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      animate="show"
    >
      {React.Children.map(children, (child) =>
        React.isValidElement(child) ? (
          <motion.div variants={item}>{child}</motion.div>
        ) : (
          child
        )
      )}
    </motion.div>
  )
}
