"use client";

import { motion } from "framer-motion";
import { ChatInput } from "@/app/components/chat/ChatInput";
import Logo from "@/app/components/Logo";
import { fadeInUp, staggerContainer, transition } from "@/app/lib/motion";

type ChatIntroProps = {
  onSend: (message: string) => void;
  disabled?: boolean;
};

export function ChatIntro({ onSend, disabled }: ChatIntroProps) {
  return (
    <motion.div
      key="intro"
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      variants={staggerContainer}
      className="mx-auto w-full max-w-2xl text-center"
    >
      <motion.div variants={fadeInUp} transition={transition} className="mb-10 flex justify-center sm:mb-12">
        <Logo className="origin-center scale-110 sm:scale-125" />
      </motion.div>

      <motion.h1
        variants={fadeInUp}
        transition={transition}
        className="text-balance text-[1.875rem] font-semibold leading-[1.12] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem]"
      >
        What are you shopping for today?
      </motion.h1>

      <motion.p
        variants={fadeInUp}
        transition={transition}
        className="mx-auto mt-4 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg"
      >
        Ask anything. We&apos;ll help you buy smarter.
      </motion.p>

      <motion.div variants={fadeInUp} transition={transition} className="mx-auto mt-10 w-full sm:mt-12">
        <ChatInput onSubmit={onSend} disabled={disabled} />
      </motion.div>
    </motion.div>
  );
}
