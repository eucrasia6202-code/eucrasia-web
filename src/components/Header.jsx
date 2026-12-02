import { useEffect, useState, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Header.css";
import logoImg from "../assets/optimized/Eucrasia Logo.png";

const FOCUSABLE_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

const navItems = [
  { label: "Home",              to: "/",                  ariaLabel: "Eucrasia home - herbal supplements India" },
  { label: "About Us",          to: "/about",             ariaLabel: "About Eucrasia - ayurvedic wellness brand" },
  { label: "Why Eucrasia",      to: "/why-eucrasia",      ariaLabel: "Why Eucrasia - standardized Ayurvedic extracts" },
  { label: "Therapeutic Index", to: "/therapeutic-index", ariaLabel: "Eucrasia Therapeutic Index - clinical formulations and pharmacology", isButton: true },
  { label: "D2D",               to: "/doctors",           ariaLabel: "Doctor-trusted herbal formulations" },
  { label: "Combo Packs",       to: "/combo-packs",       ariaLabel: "Herbal wellness combo packs and ayurvedic products" },
  { label: "Blogs",             to: "/blogs",             ariaLabel: "Herbal wellness and ayurvedic blog" },
  { label: "Contact",           to: "/contact",           ariaLabel: "Contact Eucrasia - get in touch" },
];

const Header = () => {
  const [isOpen, setIsOpen]           = useState(false);
  const [isScrolled, setIsScrolled]   = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const userMenuRef      = useRef(null);
  const mobileNavRef     = useRef(null);
  const menuToggleRef    = useRef(null);
  const previousActiveRef = useRef(null);

  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setIsOpen(false);
  };

  /* Scroll detection */
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Body scroll lock */
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  /* Escape key */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { setIsOpen(false); setUserMenuOpen(false); }
    };
    if (isOpen || userMenuOpen) {
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
  }, [isOpen, userMenuOpen]);

  /* Focus trap */
  useEffect(() => {
    const drawer = mobileNavRef.current;
    if (!drawer) return;

    if (isOpen) {
      previousActiveRef.current = document.activeElement;
      drawer.removeAttribute("inert");
      const focusables = drawer.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusables[0]) focusables[0].focus();

      const handleTab = (e) => {
        if (e.key !== "Tab") return;
        const all = Array.from(drawer.querySelectorAll(FOCUSABLE_SELECTOR));
        const idx = all.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { e.preventDefault(); all[all.length - 1]?.focus(); }
        else if (!e.shiftKey && idx >= all.length - 1) { e.preventDefault(); all[0]?.focus(); }
      };
      drawer.addEventListener("keydown", handleTab);
      return () => {
        drawer.removeEventListener("keydown", handleTab);
        drawer.setAttribute("inert", "");
        previousActiveRef.current?.focus?.();
      };
    }
    drawer.setAttribute("inert", "");
  }, [isOpen]);

  /* Click outside user menu */
  useEffect(() => {
    const onClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    if (userMenuOpen) {
      document.addEventListener("click", onClickOutside);
      return () => document.removeEventListener("click", onClickOutside);
    }
  }, [userMenuOpen]);

  /* Predictive Prefetching */
  const prefetchPage = (path) => {
    switch (path) {
      case "/about":             import("../pages/About"); break;
      case "/why-eucrasia":      import("../pages/WhyEucrasia"); break;
      case "/therapeutic-index": import("../pages/MasterTherapeuticIndex"); break;
      case "/doctors":           import("../pages/Doctors"); break;
      case "/combo-packs":
      case "/store":             import("../pages/Kits"); break;
      case "/blogs":             import("../pages/Blogs"); break;
      case "/contact":           import("../pages/Contact"); break;
      case "/login":             import("../pages/Login"); break;
      case "/cart":              import("../pages/Cart"); break;
      default: break;
    }
  };

  const userIcon = (
    <svg viewBox="0 0 24 24" className="hd-svg" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c.9-3.6 4-5.5 7.5-5.5s6.6 1.9 7.5 5.5" strokeLinecap="round" />
    </svg>
  );
  const cartIcon = (
    <svg viewBox="0 0 24 24" className="hd-svg" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" strokeLinejoin="round" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" strokeLinecap="round" />
    </svg>
  );

  return (
    <>
      <header
        role="banner"
        className={`hd ${isScrolled ? "hd--scrolled" : ""}`}
        aria-label="Site header"
      >
        <div className="hd-util" aria-hidden={isScrolled}>
          <div className="hd-wrap hd-util__inner">
            <p className="hd-util__text">Clinical-grade Ayurvedic formulations, trusted by physicians</p>
            <div className="hd-util__links">
              <a href="tel:+919392485250" tabIndex={isScrolled ? -1 : 0}>+91 93924 85250</a>
              <a href="mailto:care@eucrasia.com" tabIndex={isScrolled ? -1 : 0}>care@eucrasia.com</a>
              <NavLink to="/doctors" tabIndex={isScrolled ? -1 : 0}>For doctors</NavLink>
            </div>
          </div>
        </div>

        <div className="hd-bar">
          <div className="hd-wrap hd-bar__inner">
            <NavLink
              to="/"
              className="hd-logo"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Eucrasia - Herbal supplements and ayurvedic wellness"
            >
              <img src={logoImg} alt="Eucrasia" width="236" height="144" />
            </NavLink>

            <nav aria-label="Main navigation" className="hd-nav">
              <ul>
                {navItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      onMouseEnter={() => prefetchPage(item.to)}
                      className={({ isActive }) =>
                        `hd-nav__link${item.isButton ? " hd-nav__link--pill" : ""}${isActive ? " is-active" : ""}`
                      }
                      aria-label={item.ariaLabel}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hd-actions">
              {user ? (
                <div className="hd-user" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="hd-icon"
                    aria-label="Account menu"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                  >
                    {userIcon}
                  </button>
                  {userMenuOpen && (
                    <div className="hd-menu" role="menu">
                      <NavLink to="/profile" role="menuitem" onMouseEnter={() => prefetchPage("/profile")} onClick={() => setUserMenuOpen(false)} className="hd-menu__item">
                        Profile
                      </NavLink>
                      <NavLink to="/orders" role="menuitem" onClick={() => setUserMenuOpen(false)} className="hd-menu__item">
                        Order history
                      </NavLink>
                      <button type="button" role="menuitem" onClick={() => { setUserMenuOpen(false); handleLogout(); }} className="hd-menu__item hd-menu__item--danger">
                        Log out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink to="/login" className="hd-icon" aria-label="Log in" onMouseEnter={() => prefetchPage("/login")}>
                  {userIcon}
                </NavLink>
              )}

              <NavLink
                to="/cart"
                onMouseEnter={() => prefetchPage("/cart")}
                className="hd-icon"
                aria-label={`Cart${itemCount > 0 ? `, ${itemCount} items` : ""}`}
              >
                {cartIcon}
                {itemCount > 0 && <span className="hd-count" aria-hidden="true">{itemCount}</span>}
              </NavLink>

              <NavLink to="/combo-packs" className="hd-shop" onMouseEnter={() => prefetchPage("/combo-packs")}>
                Shop
              </NavLink>

              <button
                ref={menuToggleRef}
                type="button"
                className="hd-toggle"
                onClick={() => setIsOpen((v) => !v)}
                aria-expanded={isOpen}
                aria-controls="mobile-nav"
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              >
                <span className={`hd-burger${isOpen ? " is-open" : ""}`} aria-hidden="true"><span /><span /></span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className={`hd-overlay ${isOpen ? "open" : ""}`} onClick={() => setIsOpen(false)} role="presentation" aria-hidden="true" />

      <aside
        ref={mobileNavRef}
        id="mobile-nav"
        className={`hd-drawer ${isOpen ? "open" : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
      >
        <div className="hd-drawer__top">
          <img src={logoImg} alt="Eucrasia" className="hd-drawer__logo" width="236" height="144" />
          <button type="button" className="hd-icon" onClick={() => setIsOpen(false)} aria-label="Close navigation menu">
            <svg viewBox="0 0 24 24" className="hd-svg" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav aria-label="Mobile navigation links" className="hd-drawer__nav">
          <ul>
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  onMouseEnter={() => prefetchPage(item.to)}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) => `hd-drawer__link${isActive ? " is-active" : ""}`}
                  aria-label={item.ariaLabel}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hd-drawer__foot">
          <NavLink to="/cart" onClick={() => setIsOpen(false)} className="eu-btn eu-btn--solid eu-btn--block">
            View cart{itemCount > 0 ? ` (${itemCount})` : ""}
          </NavLink>
          {user ? (
            <div className="hd-drawer__account">
              <NavLink to="/profile" onClick={() => setIsOpen(false)}>My profile</NavLink>
              <NavLink to="/orders" onClick={() => setIsOpen(false)}>Order history</NavLink>
              <button type="button" onClick={handleLogout}>Log out</button>
            </div>
          ) : (
            <NavLink to="/login" onClick={() => setIsOpen(false)} className="eu-btn eu-btn--line eu-btn--block">
              Log in / Sign up
            </NavLink>
          )}
          <div className="hd-drawer__contact">
            <a href="tel:+919392485250">+91 93924 85250</a>
            <a href="mailto:care@eucrasia.com">care@eucrasia.com</a>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Header;