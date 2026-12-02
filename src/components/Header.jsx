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

/* Arrow icon used inside mobile links */
const ArrowRight = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 mobile-link-arrow" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 10h12M10 4l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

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

  return (
    <>
      {/* ─── HEADER ─────────────────────────────────────────── */}
      <header
        role="banner"
        className={`navbar fixed inset-x-0 top-0 z-[60] ${isScrolled ? "navbar--scrolled" : ""}`}
        aria-label="Site header"
      >
        <div className="flex w-full items-center justify-between px-4 py-2 sm:px-6 lg:max-w-7xl lg:mx-auto">
          {/* Logo */}
          <NavLink
            to="/"
            className="flex flex-col leading-tight shrink-0"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Eucrasia - Herbal supplements and ayurvedic wellness"
          >
            <img src={logoImg} alt="Eucrasia Logo" className="h-11 w-auto object-contain" />
          </NavLink>

          {/* Desktop Nav */}
          <nav
            role="navigation"
            aria-label="Main navigation"
            className="hidden items-center gap-4 xl:gap-7 text-sm font-medium text-slate-700 lg:flex"
          >
            <ul className="flex items-center gap-3.5 xl:gap-6 list-none m-0 p-0">
              {navItems.map((item) => (
                <li key={item.to} className="m-0">
                  <NavLink
                    to={item.to}
                    onMouseEnter={() => prefetchPage(item.to)}
                    className={({ isActive }) =>
                      item.isButton
                        ? `nav-ti-btn ${isActive ? "active" : ""}`
                        : `nav-link ${isActive ? "active text-emerald-900 font-semibold" : ""}`
                    }
                    aria-label={item.ariaLabel}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="flex items-center gap-3 sm:gap-4">
              {/* User icon / dropdown */}
              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="icon-btn"
                    aria-label="User menu"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.3 0-6 2-6 4.5V20h12v-1.5C18 16 15.3 14 12 14Z" />
                    </svg>
                  </button>
                  {userMenuOpen && (
                    <div className="user-dropdown">
                      <NavLink 
                        to="/profile" 
                        onMouseEnter={() => prefetchPage("/profile")}
                        onClick={() => setUserMenuOpen(false)} 
                        className="user-dropdown-item"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.3 0-6 2-6 4.5V20h12v-1.5C18 16 15.3 14 12 14Z" />
                        </svg>
                        Profile
                      </NavLink>
                      <NavLink to="/orders" onClick={() => setUserMenuOpen(false)} className="user-dropdown-item">
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
                        </svg>
                        Order history
                      </NavLink>
                      <button
                        type="button"
                        onClick={() => { setUserMenuOpen(false); handleLogout(); }}
                        className="user-dropdown-item user-dropdown-item--logout"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                        </svg>
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink to="/login" className="icon-btn" aria-label="Login">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
                    <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.3 0-6 2-6 4.5V20h12v-1.5C18 16 15.3 14 12 14Z" strokeWidth="1.5" />
                  </svg>
                </NavLink>
              )}

              {/* Cart icon */}
              <NavLink 
                to="/cart" 
                onMouseEnter={() => prefetchPage("/cart")}
                className="icon-btn relative" 
                aria-label={`Cart${itemCount > 0 ? `, ${itemCount} items` : ""}`}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
                  <path d="M6 6h15l-1.5 9H8L6 6Z" strokeWidth="1.5" />
                  <path d="M9 6l1-3h4l1 3" strokeWidth="1.5" />
                </svg>
                {itemCount > 0 && (
                  <span className="badge absolute -right-1 -top-1">{itemCount}</span>
                )}
              </NavLink>
            </div>

            {/* Mobile Toggle */}
            <button
              ref={menuToggleRef}
              type="button"
              className="menu-toggle flex items-center justify-center rounded-full lg:hidden"
              onClick={() => setIsOpen((v) => !v)}
              aria-expanded={isOpen}
              aria-controls="mobile-nav"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              {isOpen ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8h16M4 16h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ─── MOBILE OVERLAY ─────────────────────────────────── */}
      <div
        className={`mobile-overlay ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(false)}
        role="presentation"
        aria-hidden="true"
      />

      {/* ─── MOBILE DRAWER ──────────────────────────────────── */}
      <aside
        ref={mobileNavRef}
        id="mobile-nav"
        className={`mobile-drawer ${isOpen ? "open" : ""}`}
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
      >
        <div className="mobile-menu-panel">
          <div className="mobile-menu-inner">

            {/* Drawer header */}
            <div className="drawer-header">
              <div>
                <img src={logoImg} alt="Eucrasia Logo" className="h-9 w-auto object-contain brightness-0 invert" />
                <p className="drawer-tagline">Rooted in Nature</p>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation menu"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
                  <path d="M6 6l12 12M18 6l-12 12" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Nav section */}
            <p className="nav-section-label">Navigate</p>

            <nav aria-label="Mobile navigation links">
              <ul className="mobile-nav-list">
                {navItems.map((item, i) => (
                  <li key={item.to} className="mobile-nav-item">
                    <NavLink
                      to={item.to}
                      onMouseEnter={() => prefetchPage(item.to)}
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) => `mobile-link ${isActive ? "active" : ""}`}
                      aria-label={item.ariaLabel}
                    >
                      <span className="mobile-link-num">0{i + 1}</span>
                      {item.label}
                      <ArrowRight />
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Bottom action zone */}
            <div className="mobile-actions">
              <p className="mobile-action-label">Quick Access</p>

              {/* Cart — hero CTA */}
              <NavLink
                to="/cart"
                onClick={() => setIsOpen(false)}
                className="mobile-cart-btn"
                aria-label={`Cart${itemCount > 0 ? `, ${itemCount} items` : ""}`}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor">
                  <path d="M6 6h15l-1.5 9H8L6 6Z M9 6l1-3h4l1 3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                View Cart
                {itemCount > 0 && (
                  <span className="mobile-cart-count">{itemCount}</span>
                )}
              </NavLink>

              {/* Auth */}
              {user ? (
                <>
                  <NavLink to="/profile" className="mobile-profile-link" onClick={() => setIsOpen(false)}>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.3 0-6 2-6 4.5V20h12v-1.5C18 16 15.3 14 12 14Z" />
                    </svg>
                    My Profile
                  </NavLink>
                  <NavLink to="/orders" className="mobile-profile-link" onClick={() => setIsOpen(false)}>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
                    </svg>
                    Order History
                  </NavLink>
                  <button className="mobile-secondary mobile-secondary--danger" onClick={handleLogout}>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                    </svg>
                    Logout
                  </button>
                </>
              ) : (
                <NavLink to="/login" className="mobile-secondary" onClick={() => setIsOpen(false)}>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-3.3 0-6 2-6 4.5V20h12v-1.5C18 16 15.3 14 12 14Z" />
                  </svg>
                  Login / Sign Up
                </NavLink>
              )}
            </div>

          </div>
        </div>
      </aside>
    </>
  );
};

export default Header;