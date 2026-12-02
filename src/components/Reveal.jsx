import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { fadeUp, stagger } from "../animations/variants";

const Reveal = ({
  children,
  className = "",
  once = true,
  amount = 0.2,
  as: Tag = "div",
  variants = fadeUp,
  useStagger = false,
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once, amount });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="initial"
      animate={isInView ? "animate" : "initial"}
      variants={useStagger ? stagger : variants}
    >
      <Tag className="contents">{children}</Tag>
    </motion.div>
  );
};

export default Reveal;
