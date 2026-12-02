export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

export const fadeUp = {
  initial: { opacity: 0, y: 18, filter: "blur(6px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export const fadeDown = {
  initial: { opacity: 0, y: -18, filter: "blur(6px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export const fadeIn = {
  initial: { opacity: 0, filter: "blur(6px)" },
  animate: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

export const stagger = {
  animate: {
    transition: { staggerChildren: 0.08, delayChildren: 0.08 },
  },
};

export const cardHover = {
  hover: {
    y: -8,
    boxShadow: "0 20px 40px rgba(14, 30, 20, 0.18)",
    borderColor: "rgba(176, 140, 77, 0.55)",
    transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
  },
};

export const buttonHover = {
  hover: { scale: 1.03, transition: { duration: 0.2 } },
};
