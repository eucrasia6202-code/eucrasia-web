import { useEffect } from "react";
import ParallaxSection from "../components/ParallaxSection";
import "./Legal.css";
import { updateSEO } from "../utils/seo";

const PrivacyPolicy = () => {
  useEffect(() => {
    const prevTitle = updateSEO({
      title: "Privacy Policy | Eucrasia",
      description: "How Eucrasia protects your privacy and manages your personal data."
    }, "/privacy");
    return () => { document.title = prevTitle; };
  }, []);

  return (
    <main className="legal-page bg-white text-slate-900">
      <ParallaxSection
        backgroundImage="/images/contact-hero.jpg"
        strength={200}
        overlay="bg-emerald-950/55"
        className="min-h-[40vh]"
      >
        <div className="mx-auto flex min-h-[40vh] max-w-4xl flex-col justify-center px-6 py-16 text-white">
          <span className="chip-pill">Legal</span>
          <h1 className="mt-6 text-3xl font-semibold md:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-emerald-50/90">
            Last updated: {new Date().toLocaleDateString("en-IN")}
          </p>
        </div>
      </ParallaxSection>

      <section className="legal-section mx-auto max-w-3xl px-6 py-16">
        <div className="legal-content">
          <h2>1. Information We Collect</h2>
          <p>
            We collect information you provide when placing orders, creating an account, or contacting us:
          </p>
          <ul>
            <li>Name, email address, phone number</li>
            <li>Shipping and billing address</li>
            <li>Order history and preferences</li>
            <li>Payment information (processed securely by Razorpay)</li>
          </ul>

          <h2>2. Payment Processing</h2>
          <p>
            Payments are processed through <strong>Razorpay</strong>, a PCI-DSS compliant payment gateway. We do not store your full card details on our servers. Razorpay handles all payment data securely in accordance with applicable regulations.
          </p>

          <h2>3. Shipping and Fulfilment</h2>
          <p>
            We share your name, address, and phone number with <strong>Shiprocket</strong> and our logistics partners to fulfil and deliver your orders. This data is used solely for delivery purposes.
          </p>

          <h2>4. How We Use Your Information</h2>
          <ul>
            <li>To process and deliver your orders</li>
            <li>To communicate about your orders and account</li>
            <li>To improve our products and services</li>
            <li>To comply with legal obligations</li>
          </ul>

          <h2>5. Data Security</h2>
          <p>
            We implement appropriate technical and organisational measures to protect your personal data against unauthorised access, alteration, or destruction.
          </p>

          <h2>6. Cookies and Analytics</h2>
          <p>
            Our website may use cookies and similar technologies to improve your experience. You can manage cookie preferences through your browser settings.
          </p>

          <h2>7. Your Rights</h2>
          <p>
            You have the right to access, correct, or delete your personal data. Contact us at <a href="mailto:care@eucrasia.com">care@eucrasia.com</a> for any privacy-related requests.
          </p>

          <h2>8. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. The updated version will be posted on this page with a revised "Last updated" date.
          </p>

          <p className="legal-contact">
            For questions about this Privacy Policy, contact us at{" "}
            <a href="mailto:care@eucrasia.com">care@eucrasia.com</a> or{" "}
            <a href="/contact">via our Contact page</a>.
          </p>
        </div>
      </section>
    </main>
  );
};

export default PrivacyPolicy;
