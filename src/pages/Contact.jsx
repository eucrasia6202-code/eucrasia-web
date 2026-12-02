import { useEffect } from "react";
import { Link } from "react-router-dom";
import { updateSEO } from "../utils/seo";
import contactImg from "../assets/optimized/contact.png";
import "./Contact.css";

const WHATSAPP_NUMBER = "919392485250"; // Primary business number in international format
const ADDRESS = "# 12/107, 3rd floor, Kodandaramnagar, Dilsukhnagar, Hyderabad-500060";
const PHONES = ["9392485250", "9347060555", "9030927070"];

const TOPICS = [
  "Combo pack order or question",
  "D2D / clinic partnership",
  "Bulk order",
  "Research collaboration",
  "Something else",
];

const Contact = () => {
  useEffect(() => {
    const prevTitle = updateSEO(
      {
        title: "Contact Us | Eucrasia",
        description: "Get in touch with Eucrasia's wellness experts for clinical consultations or product inquiries.",
      },
      "/contact"
    );
    return () => { document.title = prevTitle; };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const f = new FormData(event.target);
    const lines = [
      `Hi Eucrasia! I'm ${f.get("firstName")} ${f.get("lastName")}.`,
      `Topic: ${f.get("topic")}`,
      f.get("email") ? `Email: ${f.get("email")}` : null,
      f.get("phone") ? `Phone: ${f.get("phone")}` : null,
      "",
      f.get("message"),
    ].filter((l) => l !== null);
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  };

  return (
    <div className="eu-page ct">
      <section className="eu-intro">
        <div className="eu-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="eu-breadcrumb">
              <li><Link to="/">Home</Link></li>
              <li><span aria-current="page">Contact</span></li>
            </ol>
          </nav>
          <p className="eu-kicker">Connect</p>
          <h1 className="eu-h1">Restoring Wellness, Together.</h1>
          <p className="eu-lead ct-lead">
            Whether you are a patient seeking a combo pack or a practitioner looking for clinical partnership, our
            team is ready to assist.
          </p>
          <figure className="eu-figure ct-banner">
            <img src={contactImg} alt="" width="1200" height="260" />
          </figure>
        </div>
      </section>

      <section className="eu-sec ct-main">
        <div className="eu-wrap ct-grid">
          <form className="ct-form" onSubmit={handleSubmit} aria-labelledby="ct-form-title">
            <h2 id="ct-form-title" className="eu-h2">How can we help?</h2>
            <p className="eu-body">Clicking send will open WhatsApp to message our team instantly.</p>

            <div className="ct-row">
              <label className="ct-field">
                <span>First name</span>
                <input type="text" name="firstName" autoComplete="given-name" required />
              </label>
              <label className="ct-field">
                <span>Last name</span>
                <input type="text" name="lastName" autoComplete="family-name" required />
              </label>
            </div>
            <div className="ct-row">
              <label className="ct-field">
                <span>Email address</span>
                <input type="email" name="email" autoComplete="email" required />
              </label>
              <label className="ct-field">
                <span>Phone <em>(optional)</em></span>
                <input type="tel" name="phone" autoComplete="tel" inputMode="tel" />
              </label>
            </div>
            <label className="ct-field">
              <span>Topic</span>
              <select name="topic" defaultValue={TOPICS[0]}>
                {TOPICS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="ct-field">
              <span>Message</span>
              <textarea name="message" rows="5" placeholder="Tell us how we can help." required />
            </label>
            <button type="submit" className="eu-btn eu-btn--solid ct-submit">Send via WhatsApp</button>
          </form>

          <aside className="ct-aside" aria-label="Contact details">
            <div className="ct-block">
              <h2 className="ct-block__title">Head Office</h2>
              <address className="ct-address">{ADDRESS}</address>
              <a
                className="eu-link"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
            </div>
            <div className="ct-block">
              <h2 className="ct-block__title">Email</h2>
              <a href="mailto:care@eucrasia.com" className="ct-big">care@eucrasia.com</a>
            </div>
            <div className="ct-block">
              <h2 className="ct-block__title">Phone</h2>
              <ul className="ct-phones">
                {PHONES.map((p) => <li key={p}><a href={`tel:+91${p}`} className="ct-big">+91 {p}</a></li>)}
              </ul>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="eu-btn eu-btn--line eu-btn--sm">
                Chat on WhatsApp
              </a>
            </div>
            <div className="ct-block ct-block--mint">
              <h2 className="ct-block__title">Clinic partnerships</h2>
              <p className="eu-body">
                Interested in doctor collaborations or bulk supply? We can tailor a program for your clinic.
              </p>
              <div className="ct-actions">
                <a href={`tel:+91${PHONES[0]}`} className="eu-btn eu-btn--solid eu-btn--sm">Request a call</a>
                <Link to="/doctors" className="eu-link">About D2D</Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default Contact;
