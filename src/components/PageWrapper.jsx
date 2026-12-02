import { AnimatePresence, motion } from "framer-motion";
import { pageTransition } from "../animations/variants";

const PageWrapper = ({ children, routeKey }) => {
  const isAuthPage = routeKey === '/login';

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={routeKey}
        variants={pageTransition}
        initial="initial"
        animate="animate"
        exit="exit"
        className={isAuthPage ? "page-auth" : "page"}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
};

export default PageWrapper;
