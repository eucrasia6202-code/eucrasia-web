import { Link } from "react-router-dom";

/**
 * A wrapper around React Router's Link that pre-fetches the target 
 * page's code chunk when the user hovers over the link.
 */
const PrefetchLink = ({ to, children, ...props }) => {
  const prefetch = () => {
    // Only prefetch if it's a relative internal link
    if (typeof to !== 'string' || !to.startsWith('/')) return;

    switch (to) {
      case "/about":        import("../pages/About"); break;
      case "/why-eucrasia": import("../pages/WhyEucrasia"); break;
      case "/doctors":      import("../pages/Doctors"); break;
      case "/combo-packs":
      case "/store":        import("../pages/Kits"); break;
      case "/blogs":        import("../pages/Blogs"); break;
      case "/contact":      import("../pages/Contact"); break;
      case "/login":        import("../pages/Login"); break;
      case "/cart":         import("../pages/Cart"); break;
      case "/profile":      import("../pages/Profile"); break;
      case "/orders":       import("../pages/OrderHistory"); break;
      default: break;
    }
  };

  return (
    <Link to={to} onMouseEnter={prefetch} {...props}>
      {children}
    </Link>
  );
};

export default PrefetchLink;
