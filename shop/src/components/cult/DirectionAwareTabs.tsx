// Adapted from "Direction Aware Tabs" of Cult UI (https://www.cult-ui.com), MIT licence: see THIRD_PARTY_NOTICES.md
// Changes: CSS Modules instead of Tailwind, no extra measuring library, real tab roles and keyboard arrows,
// and no slide or blur when the person asked for reduced motion.
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./DirectionAwareTabs.module.css";

export type Tab = { id: string; label: string; content: ReactNode };

type DirectionAwareTabsProps = { tabs: Tab[]; label: string };

const variants = {
  initial: (direction: number) => ({ x: 80 * direction, opacity: 0, filter: "blur(4px)" }),
  active: { x: 0, opacity: 1, filter: "blur(0px)" },
  exit: (direction: number) => ({ x: -80 * direction, opacity: 0, filter: "blur(4px)" }),
};

// Tabs whose content slides in from the side you are moving towards
export function DirectionAwareTabs({ tabs, label }: DirectionAwareTabsProps) {
  const base = useId();
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [height, setHeight] = useState<number | "auto">("auto");
  const measured = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const node = measured.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setHeight(node.getBoundingClientRect().height));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const select = (index: number) => {
    if (index === active) return;
    setDirection(index > active ? 1 : -1);
    setActive(index);
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    select(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className={styles.root}>
      <div role="tablist" aria-label={label} className={styles.list}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            role="tab"
            type="button"
            id={`${base}-tab-${tab.id}`}
            aria-selected={index === active}
            aria-controls={`${base}-panel`}
            tabIndex={index === active ? 0 : -1}
            className={index === active ? styles.tabActive : styles.tab}
            onClick={() => select(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {index === active && (
              <motion.span
                layoutId={`${base}-bubble`}
                className={styles.bubble}
                transition={
                  reduceMotion ? { duration: 0 } : { type: "spring", bounce: 0.19, duration: 0.4 }
                }
              />
            )}
            <span className={styles.tabLabel}>{tab.label}</span>
          </button>
        ))}
      </div>

      <motion.div
        className={styles.viewport}
        initial={false}
        animate={{ height }}
        transition={reduceMotion ? { duration: 0 } : { type: "spring", bounce: 0.2, duration: 0.4 }}
      >
        <div ref={measured}>
          <AnimatePresence custom={direction} mode="popLayout" initial={false}>
            <motion.div
              key={active}
              id={`${base}-panel`}
              role="tabpanel"
              aria-labelledby={`${base}-tab-${tabs[active]?.id}`}
              custom={direction}
              variants={reduceMotion ? undefined : variants}
              initial={reduceMotion ? false : "initial"}
              animate="active"
              exit={reduceMotion ? undefined : "exit"}
              transition={{ duration: 0.35, type: "spring", bounce: 0.2 }}
              className={styles.panel}
            >
              {tabs[active]?.content}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
