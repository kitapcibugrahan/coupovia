"use client";

import { Children, type ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import {
  buttonHover,
  buttonTap,
  cardHover,
  fadeInUp,
  linkHover,
  pageTransition,
  revealUp,
  staggerContainer,
  staggerItem,
  transition,
  viewport,
} from "@/app/lib/motion";

export function FadeIn({
  children,
  className,
  delay = 0,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number }) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : "visible"}
      variants={fadeInUp}
      transition={{ ...transition, delay }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
  ...props
}: HTMLMotionProps<"div"> & { delay?: number }) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={reduced ? false : "hidden"}
      whileInView={reduced ? undefined : "visible"}
      viewport={viewport}
      variants={revealUp}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function MotionSection({
  children,
  className,
  ...props
}: HTMLMotionProps<"section">) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.section
      initial={reduced ? false : "hidden"}
      whileInView={reduced ? undefined : "visible"}
      viewport={viewport}
      variants={revealUp}
      className={className}
      {...props}
    >
      {children}
    </motion.section>
  );
}

export function Stagger({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={reduced ? false : "hidden"}
      whileInView={reduced ? undefined : "visible"}
      viewport={viewport}
      variants={staggerContainer}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      variants={reduced ? undefined : staggerItem}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function MotionButton({
  children,
  className,
  ...props
}: HTMLMotionProps<"button">) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.button
      whileHover={reduced ? undefined : buttonHover}
      whileTap={reduced ? undefined : buttonTap}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function MotionLink({
  children,
  className,
  ...props
}: HTMLMotionProps<"a">) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.a
      whileHover={reduced ? undefined : buttonHover}
      whileTap={reduced ? undefined : buttonTap}
      className={className}
      {...props}
    >
      {children}
    </motion.a>
  );
}

export function MotionNavLink({
  href,
  children,
  onClick,
  className = "",
}: {
  href: string;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.a
      href={href}
      onClick={onClick}
      whileHover={reduced ? undefined : linkHover}
      className={`group relative text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-accent ${className}`}
    >
      {children}
      <span className="absolute -bottom-1 left-0 h-0.5 w-0 rounded-full bg-accent transition-all duration-300 ease-out group-hover:w-full" />
    </motion.a>
  );
}

export function MotionCard({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      variants={staggerItem}
      whileHover={reduced ? undefined : cardHover}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : "visible"}
      variants={pageTransition}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedMain({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion() ?? false;
  const sections = Children.toArray(children);

  return (
    <main id="main-content" tabIndex={-1} className="outline-none">
      {sections.map((section, index) =>
        index === 0 || reduced ? (
          <div key={index}>{section}</div>
        ) : (
          <Reveal key={index} delay={index * 0.02}>
            {section}
          </Reveal>
        ),
      )}
    </main>
  );
}
