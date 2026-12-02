import { useEffect } from "react";
import ParallaxSection from "../components/ParallaxSection";
import "./Legal.css";
import { updateSEO } from "../utils/seo";

const TermsConditions = () => {
  useEffect(() => {
    const prevTitle = updateSEO({
      title: "Terms & Conditions | Eucrasia",
      description: "Our terms and conditions for using Eucrasia's wellness solutions."
    }, "/terms");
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
            Terms &amp; Conditions
          </h1>
          <p className="mt-4 text-emerald-50/90">
            Last updated: {new Date().toLocaleDateString("en-IN")}
          </p>
        </div>
      </ParallaxSection>

      <section className="legal-section mx-auto max-w-3xl px-6 py-16">
        <div className="legal-content">
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing or using the Eucrasia website and placing orders, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use our services.
          </p>

          <h2>2. Products and Services</h2>
          <p>
            Eucrasia offers Ayurvedic herbal formulations and wellness products. Product information, including descriptions and pricing, is subject to change. We strive to ensure accuracy but do not warrant that product descriptions or other content are error-free.
          </p>

          <h2>3. Payment Terms</h2>
          <p>
            All payments are processed through <strong>Razorpay</strong>. By completing a purchase, you agree to Razorpay&apos;s terms of service. We accept major credit/debit cards, UPI, net banking, and other methods offered by Razorpay. Payment must be received before order processing.
          </p>

          <h2>4. Shipping and Delivery</h2>
          <p>
            We use <strong>Shiprocket</strong> and affiliated logistics partners for order fulfilment. Delivery timelines are estimates and may vary based on location and courier availability. We are not liable for delays caused by third-party carriers or unforeseen circumstances.
          </p>

          <h2>5. Refund and Return Policy</h2>
          <p>
            Refunds are processed in accordance with our refund policy. For defective or damaged products, please contact us within 7 days of delivery with proof. Refunds will be credited to the original payment method via Razorpay. Ayurvedic and herbal products may have limited return eligibility due to hygiene and safety regulations.
          </p>

          <h2>6. Cancellation</h2>
          <p>
            Orders may be cancelled before shipment. Once an order has been shipped, cancellation may not be possible. Contact us at <a href="mailto:care@eucrasia.com">care@eucrasia.com</a> for cancellation requests.
          </p>

          <h2>7. Limitation of Liability</h2>
          <p>
            Eucrasia shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or services. Our liability is limited to the purchase price of the product in question.
          </p>

          <h2>8. Governing Law</h2>
          <p>
            These Terms shall be governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Hyderabad, India.
          </p>

          <h2>9. Changes</h2>
          <p>
            We reserve the right to modify these Terms at any time. Continued use of our services after changes constitutes acceptance of the revised Terms.
          </p>

          <p className="legal-contact">
            For questions about these Terms, contact us at{" "}
            <a href="mailto:care@eucrasia.com">care@eucrasia.com</a> or{" "}
            <a href="/contact">via our Contact page</a>.
          </p>
        </div>
      </section>
    </main>
  );
};

export default TermsConditions;
