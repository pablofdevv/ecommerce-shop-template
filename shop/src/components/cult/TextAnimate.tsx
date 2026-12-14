// Adapted from "Text Animate" (whipInUp) of Cult UI (https://www.cult-ui.com), MIT licence: see THIRD_PARTY_NOTICES.md
// Changes: it renders the heading level you ask for, it has no Tailwind classes, the words never break in the
// middle, screen readers read the whole text once, and nothing moves if the person asked for reduced motion.
import { motion, useReducedMotion } from "motion/react";

type TextAnimateProps = {
  text: string;
  as?: "h1" | "h2";
  className?: string;
  delay?: number;
};

const container = (delay: number) => ({
  hidden: {},
  visible: { transition: { staggerChildren: 0.025, delayChildren: delay } },
});

const letter = {
  hidden: { opacity: 0, y: "0.35em" },
  visible: {
    opacity: 1,
    y: "0em",
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

// A heading whose letters rise into place one after another
export function TextAnimate({ text, as = "h2", className, delay = 0 }: TextAnimateProps) {
  const reduceMotion = useReducedMotion();
  const Heading = as === "h1" ? motion.h1 : motion.h2;

  if (reduceMotion) {
    const Plain = as;
    return <Plain className={className}>{text}</Plain>;
  }

  return (
    <Heading
      className={className}
      aria-label={text}
      variants={container(delay)}
      initial="hidden"
      animate="visible"
    >
      {text.split(" ").map((word, wordIndex) => (
        <span
          key={wordIndex}
          aria-hidden="true"
          style={{ display: "inline-block", whiteSpace: "nowrap", marginRight: "0.25em" }}
        >
          {Array.from(word).map((char, charIndex) => (
            <motion.span key={charIndex} variants={letter} style={{ display: "inline-block" }}>
              {char}
            </motion.span>
          ))}
        </span>
      ))}
    </Heading>
  );
}
