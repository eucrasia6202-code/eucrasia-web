import { Link } from "react-router-dom";
import logoImg from "../assets/optimized/Eucrasia Logo.png";
import "./Footer.css";

const EXPLORE = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/why-eucrasia", label: "Why Eucrasia" },
  { to: "/blogs", label: "Blogs" },
  { to: "/reviews", label: "Reviews" },
  { to: "/contact", label: "Contact" },
];

const PRODUCTS = [
  { to: "/combo-packs", label: "Combo packs" },
  { to: "/product/stressdip-kit", label: "StressDIP Combo Pack" },
  { to: "/product/varicasia-combo-pack", label: "Varicasia Combo Pack" },
  { to: "/review", label: "Write a review" },
];

const DOCTORS = [
  { to: "/doctors", label: "D2D (Direct To Doctors)" },
  { to: "/therapeutic-index", label: "Therapeutic Index" },
];

const Footer = () => (
  <footer className="ft" aria-labelledby="footer-heading">
    <h2 id="footer-heading" className="eu-sr">Eucrasia site footer</h2>
    <div className="ft-wrap ft-main">
      <div className="ft-brand">
        <Link to="/" aria-label="Eucrasia home">
          <img src={logoImg} alt="Eucrasia" width="236" height="144" className="ft-logo" loading="lazy" />
        </Link>
        <p className="ft-tagline">
          Extracting the best from Nature. Premium herbal pharma blends inspired by clinical rigor and botanical purity.
        </p>
        <Link to="/contact" className="eu-btn eu-btn--solid eu-btn--sm" aria-label="Book a consultation with Eucrasia">
          Book a Consultation
        </Link>
      </div>

      <nav className="ft-col" aria-label="Explore">
        <h3 className="ft-title">Explore</h3>
        <ul>{EXPLORE.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
      </nav>

      <nav className="ft-col" aria-label="Products">
        <h3 className="ft-title">Shop</h3>
        <ul>{PRODUCTS.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
        <h3 className="ft-title ft-title--gap">For doctors</h3>
        <ul>{DOCTORS.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
      </nav>

      <div className="ft-col">
        <h3 className="ft-title">Contact</h3>
        <address className="ft-address">
          # 12/107, 3rd floor, Kodandaramnagar, Dilsukhnagar, Hyderabad-500060
        </address>
        <ul className="ft-contact">
          <li><a href="mailto:care@eucrasia.com">care@eucrasia.com</a></li>
          <li><a href="tel:+919392485250">9392485250</a></li>
          <li><a href="tel:+919347060555">9347060555</a></li>
          <li><a href="tel:+919030927070">9030927070</a></li>
        </ul>
      </div>
    </div>

    <div className="ft-base">
      <div className="ft-wrap ft-base__inner">
        <p>© {new Date().getFullYear()} Eucrasia. All rights reserved.</p>
        <ul>
          <li><Link to="/privacy-policy">Privacy Policy</Link></li>
          <li><Link to="/terms-conditions">Terms &amp; Conditions</Link></li>
        </ul>
      </div>
    </div>
  </footer>
);

export default Footer;
