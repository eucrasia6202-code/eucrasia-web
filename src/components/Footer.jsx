import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:py-14 md:grid-cols-3 md:py-16 lg:px-8">
        <div>
          <h2 className="text-lg font-semibold text-emerald-900">Eucrasia</h2>
          <p className="mt-3 text-sm text-slate-600">
            Extracting the best from Nature. Premium herbal pharma blends
            inspired by clinical rigor and botanical purity.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
            Explore
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link className="footer-link" to="/">
                Home
              </Link>
            </li>
            <li>
              <Link className="footer-link" to="/about">
                About Us
              </Link>
            </li>
            <li>
              <Link className="footer-link" to="/why-eucrasia">
                Why Eucrasia
              </Link>
            </li>
            <li>
              <Link className="footer-link" to="/therapeutic-index">
                Therapeutic Index
              </Link>
            </li>
            <li>
              <Link className="footer-link" to="/combo-packs">
                Combo packs
              </Link>
            </li>
            <li>
              <Link className="footer-link footer-link--highlight" to="/reviews">
                Reviews
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
            Contact
          </h3>
          <p className="mt-4 text-sm text-slate-600 font-sans">
            # 12/107, 3rd floor, Kodandaramnagar, Dilsukhnagar,
            Hyderabad-500060 <br />
            care@eucrasia.com <br />
            9392485250, 9347060555, 9030927070
          </p>
          <Link to="/contact">
            <button className="mt-6 rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-700/30 active:scale-95 transition-transform" aria-label="Book a consultation with Eucrasia">
              Book a Consultation
            </button>
          </Link>
        </div>
      </div>
      <div className="border-t border-slate-200/70 py-6">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-slate-500 mb-4">
          <Link className="footer-link hover:text-emerald-700" to="/privacy-policy">Privacy Policy</Link>
          <Link className="footer-link hover:text-emerald-700" to="/terms-conditions">Terms & Conditions</Link>
        </div>
        <p className="text-center text-xs text-slate-500">
          © 2026 Eucrasia. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
