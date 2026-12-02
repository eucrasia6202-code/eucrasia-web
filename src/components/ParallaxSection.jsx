import { motion } from "framer-motion";
import { useRef } from "react";
import { useSmoothParallax } from "../hooks/useParallax";

const ParallaxSection = ({
  backgroundImage,
  strength = 140,
  overlay = "bg-black/25",
  children,
  className = "",
  backgroundClassName = "",
  bgSize = "cover",
}) => {
  const ref = useRef(null);
  const { smoothY } = useSmoothParallax(ref, strength);
  const foregroundY = useSmoothParallax(ref, -strength * 0.5).smoothY;

  return (
    <section ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{ y: smoothY }}
        className="absolute inset-0 will-change-transform"
        aria-hidden="true"
      >
        <div
          className={`h-[150%] w-full -translate-y-[40%] transform bg-no-repeat bg-center ${backgroundClassName}`}
          style={{
            backgroundImage: backgroundImage ? `url("${backgroundImage}")` : undefined,
            backgroundSize: bgSize || 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        />
      </motion.div>

      {overlay ? (
        <div className={`absolute inset-0 ${overlay}`} aria-hidden="true" />
      ) : null}

      <motion.div
        style={{ y: foregroundY }}
        className="relative z-10 will-change-transform"
      >
        {children}
      </motion.div>
    </section>
  );
};

export default ParallaxSection;
