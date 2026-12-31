import type { Transition } from "framer-motion";

/** Props for an `m` element that fades in from an offset, the first time it scrolls into view. */
export const reveal = (axis: "x" | "y", offset: number, transition: Transition) => ({
  initial: { opacity: 0, [axis]: offset },
  whileInView: { opacity: 1, [axis]: 0 },
  transition,
  viewport: { once: true },
});
