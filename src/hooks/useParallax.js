import { useMemo } from "react";
import { useScroll, useSpring, useTransform } from "framer-motion";

export const useParallax = (value, distance = 120) => {
  return useTransform(value, [0, 1], [0, distance]);
};

export const useSmoothParallax = (ref, distance = 120) => {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const translateY = useParallax(scrollYProgress, distance);

  const smoothY = useSpring(translateY, {
    stiffness: 80,
    damping: 20,
    mass: 0.6,
  });

  return useMemo(() => ({ scrollYProgress, smoothY }), [scrollYProgress, smoothY]);
};
