import { useCallback, useEffect } from "react";
import ParallaxSection from "../components/ParallaxSection";
import "./Contact.css";
import contactImg from "../assets/optimized/contact.png";
import { updateSEO } from "../utils/seo";

const WHATSAPP_NUMBER = "919392485250"; // Primary business number in international format

const contactDetails = [
  {
    title: "Head Office",
    detail:
      "# 12/107, 3rd floor, Kodandaramnagar, Dilsukhnagar, Hyderabad-500060",
  },
  {
    title: "Email",
    detail: "care@eucrasia.com",
  },
  {
    title: "Phone",
    detail: "+91 9392485250",
  },
];

const Contact = () => {
  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const firstName = formData.get("firstName");
    const message = formData.get("message");
    
    const text = `Hi Eucrasia! I'm ${firstName}. ${message}`;
    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;
    
    window.open(whatsappUrl, "_blank");
  };

  useEffect(() => {
    const prevTitle = updateSEO({
      title: "Contact Us | Eucrasia",
      description: "Get in touch with Eucrasia's wellness experts for clinical consultations or product inquiries."
    }, "/contact");
    return () => { document.title = prevTitle; };
  }, []);

  return (
    <div className="contact-page bg-white font-sans text-slate-900">
      <ParallaxSection
        backgroundImage={contactImg}
        strength={160}
        overlay="bg-emerald-950/65"
        className="min-h-[52vh]"
      >
        <div className="mx-auto flex min-h-[52vh] max-w-7xl flex-col justify-end px-6 pb-20 pt-24 text-white lg:pl-[12%]">
          <span className="chip-pill w-fit animate-pulse border-emerald-400 bg-emerald-500/20 text-emerald-100 backdrop-blur-sm">
            Connect
          </span>
          <h1 className="mt-8 font-serif text-5xl font-light leading-tight tracking-tight lg:text-7xl">
            Restoring <em className="font-italic">Wellness</em>, Together.
          </h1>
          <p className="mt-6 max-w-xl text-lg font-light text-emerald-50/80">
            Whether you are a patient seeking a combo pack or a practitioner looking for clinical partnership, our team is ready to assist.
          </p>
        </div>
      </ParallaxSection>

      <section className="section-spacing mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1.2fr_0.8fr]">
        <form className="card-base p-8" onSubmit={handleSubmit}>
          <h2 className="text-2xl font-semibold text-slate-900">
            How can we help?
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Clicking send will open WhatsApp to message our team instantly.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              First name
              <input
                type="text"
                name="firstName"
                className="contact-input"
                placeholder="Ananya"
                required
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Last name
              <input
                type="text"
                name="lastName"
                className="contact-input"
                placeholder="Sharma"
                required
              />
            </label>
          </div>
          <label className="mt-4 flex flex-col gap-2 text-sm font-medium text-slate-700">
            Email address
            <input
              type="email"
              name="email"
              className="contact-input"
              placeholder="you@company.com"
              required
            />
          </label>
          <label className="mt-4 flex flex-col gap-2 text-sm font-medium text-slate-700">
            Message
            <textarea
              name="message"
              rows="5"
              className="contact-input contact-input--textarea"
              placeholder="Tell us how we can help."
              required
            />
          </label>
          <button
            type="submit"
            className="mt-6 rounded-full bg-emerald-700 px-8 py-4 text-sm font-semibold text-white shadow-lg hover:shadow-emerald-900/20 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
               <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.539 2.016 2.046-.536c.945.543 1.947.831 3.242.832h.003c3.181 0 5.765-2.585 5.766-5.766 0-3.181-2.586-5.765-5.768-5.765zm3.435 8.163c-.151.424-.766.764-1.056.812-.291.049-.245.021-.496-.341-.252-.363-1.041-1.396-1.139-1.528-.098-.132-.196-.264-.294-.396s-.196-.264-.294-.396c-.098-.133-.196-.264-.294-.396s-.196-.264-.294-.396c-.098-.133-.196-.264-.294-.396s-.196-.264-.294-.396c-.098-.133-.196-.264-.294-.396s-.196-.264-.294-.396c-.4-.541-.8-.541-1.1 0 .093.12 1.921 2.52 1.921 2.52.203.272.531.066.328-.206-.203-.272-1.921-2.52-1.921-2.52.4.541.8.541 1.1 0-.414-.56-.889-.481-1.228-.159-.338.322-.962 1.21-.962 1.21 0 1.21.6 2.378 1.5 3.328s2.837 2.072 6.096 3.428l1.32.222c.983.167 1.83.056 2.519-.344.757-.442 1.258-1.211 1.258-1.211.339-.322.417-1.428.117-2.028l-1.637-.818c-.3-.15-.654-.038-.858.267l-.764.955c-.244.303-.541.341-.858.113s-3.504-2.08-4.015-2.617c-.504-.541-.219-.834.113-1.128l1.139-1.428c.189-.237.151-.564-.093-.761l-2.025-1.62c-.225-.181-.563-.151-.788.075l-1.161 1.161z"/>
            </svg>
            Send via WhatsApp
          </button>
        </form>

        <aside className="flex flex-col gap-6">
          <div className="card-base p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Contact details
            </h3>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              {contactDetails.map((item) => (
                <div key={item.title}>
                  <div className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                    {item.title}
                  </div>
                  <p className="mt-1">{item.detail}</p>
                </div>
              ))}
            </div>
            <a 
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2 rounded-full border-2 border-emerald-600 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
            >
              Chat on WhatsApp
            </a>
          </div>
          <div className="card-base p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Clinic partnerships
            </h3>
            <p className="mt-3 text-sm text-slate-600">
              Interested in doctor collaborations or bulk supply? We can tailor
              a program for your clinic.
            </p>
            <button className="mt-5 rounded-full border border-emerald-200 px-5 py-2 text-sm font-semibold text-emerald-800">
              Request a call
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default Contact;
