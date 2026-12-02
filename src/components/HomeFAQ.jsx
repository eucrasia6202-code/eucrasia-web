import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./Icons";

import { HOME_FAQS } from "../data/faqs";

const HomeFAQ = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <section className="hr2-faq-section" aria-labelledby="home-faq">
      <div className="hr2-faq-inner">
        <div className="hr2-faq-left">
          <span className="chip-pill">FAQ</span>
          <h2 id="home-faq" className="hr2-faq-heading">
            Ayurvedic Herbal Extracts &amp;<br />Clinical Wellness
          </h2>
          <p className="hr2-faq-subtext">
            Everything you need to know about our clinical-grade formulations, standardized extracts, and doctor-endorsed approach.
          </p>
          <Link to="/why-eucrasia" className="hr2-faq-cta inline-flex items-center gap-2">
            Learn more about our science <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
        <div className="hr2-faq-right">
          {HOME_FAQS.map((faq, index) => (
            <div key={index} className={`hr2-faq-item ${openFaq === index ? "hr2-faq-item--open" : ""}`}>
              <button
                type="button"
                className="hr2-faq-question"
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                aria-expanded={openFaq === index}
              >
                <span className="hr2-faq-num">{String(index + 1).padStart(2, "0")}</span>
                <span className="hr2-faq-q-text">{faq.q}</span>
                <span className={`hr2-faq-chevron ${openFaq === index ? "hr2-faq-chevron--open" : ""}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </button>
              <div className={`hr2-faq-answer ${openFaq === index ? "hr2-faq-answer--open" : ""}`}>
                <div className="hr2-faq-answer-inner">{faq.a}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeFAQ;
