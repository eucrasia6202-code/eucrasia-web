import { useState, useCallback, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import ParallaxSection from "../components/ParallaxSection";
import { StarIcon } from "../components/Icons";
import reviewHeroImg from "../assets/optimized/dia3.JPG";
import "./ReviewForm.css";
import { updateSEO } from "../utils/seo";

const ReviewForm = () => {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("product") || null;
  const orderId = searchParams.get("order") || null;

  const [form, setForm] = useState({
    customerName: "",
    email: "",
    tabletNames: "",
    rating: null,
    feedback: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [hoverRating, setHoverRating] = useState(null);

  useEffect(() => {
    const prevTitle = updateSEO({
      title: "Submit Review | Eucrasia",
      description: "Share your experience with Eucrasia's Ayurvedic products."
    }, "/review");
    return () => { document.title = prevTitle; };
  }, []);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError(null);
  }, []);

  const handleRatingClick = useCallback((r) => {
    setForm((prev) => ({ ...prev, rating: r }));
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!form.rating) {
        setError("Please select a rating.");
        return;
      }
      if (!form.tabletNames?.trim()) {
        setError("Please enter the tablet / product name.");
        return;
      }

      setError(null);
      try {
        const { error: err } = await supabase.from("reviews").insert({
          customer_name: form.customerName || null,
          email: form.email || null,
          product_id: productId || null,
          order_id: orderId || null,
          tablet_names: form.tabletNames || null,
          rating: form.rating,
          feedback: form.feedback || null,
          approved: false,
        });

        if (err) throw err;
        setSubmitted(true);
      } catch (err) {
        console.error(err);
        setError(err.message || "Failed to submit review. Please try again.");
      }
    },
    [form, productId, orderId]
  );

  if (submitted) {
    return (
      <div className="review-form-page">
        <ParallaxSection
          backgroundImage={reviewHeroImg}
          strength={200}
          overlay="bg-emerald-950/55"
          className="min-h-[50vh]"
        >
          <div className="mx-auto flex min-h-[50vh] max-w-2xl flex-col justify-center px-6 md:px-8 pt-28 pb-20 text-white text-center">
            <span className="chip-pill">Thank You</span>
            <h1 className="mt-6 text-3xl font-semibold md:text-4xl">
              Your feedback has been submitted
            </h1>
            <p className="mt-4 text-emerald-50/90">
              We appreciate you taking the time to share your experience. Your review will help us improve.
            </p>
            <Link
              to="/reviews"
              className="mt-8 inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-emerald-800"
            >
              View all reviews
            </Link>
          </div>
        </ParallaxSection>
      </div>
    );
  }

  return (
    <div className="review-form-page bg-white text-slate-900">
      <ParallaxSection
        backgroundImage={reviewHeroImg}
        strength={200}
        overlay="bg-emerald-950/55"
        className="min-h-[55vh]"
      >
        <div className="mx-auto flex min-h-[55vh] max-w-2xl flex-col justify-center px-6 md:px-8 pt-28 pb-20 text-white">
          <span className="chip-pill">Share Your Experience</span>
          <h1 className="mt-6 text-3xl font-semibold md:text-4xl">
            How was your experience?
          </h1>
          <p className="mt-4 text-emerald-50/90">
            Your feedback helps us improve. Please take a moment to rate your experience.
          </p>
        </div>
      </ParallaxSection>

      <section className="section-spacing mx-auto max-w-xl px-6">
        <form className="review-form-card" onSubmit={handleSubmit}>
          <h2 className="text-xl font-semibold text-slate-900">
            Product / Service Review
          </h2>

          {/* Rating */}
          <div className="review-form-field">
            <label className="review-form-label">
              Rating <span className="text-red-500">*</span>
            </label>
            <div
              className="review-form-stars"
              role="group"
              aria-label="Rate your experience"
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRatingClick(r)}
                  onMouseEnter={() => setHoverRating(r)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="review-form-star-btn"
                  aria-pressed={form.rating === r}
                  aria-label={`${r} star${r > 1 ? "s" : ""}`}
                >
                  <StarIcon
                    className={`w-8 h-8 transition-colors ${
                      (hoverRating ?? form.rating) >= r
                        ? "text-amber-400 fill-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Tablet names */}
          <div className="review-form-field">
            <label htmlFor="tabletNames" className="review-form-label">
              Tablet / Product name <span className="text-red-500">*</span>
            </label>
            <input
              id="tabletNames"
              type="text"
              name="tabletNames"
              value={form.tabletNames}
              onChange={handleChange}
              className="review-form-input"
              placeholder="e.g. Reso Capsules, Bliss Tablets"
            />
          </div>

          {/* Name */}
          <div className="review-form-field">
            <label htmlFor="customerName" className="review-form-label">
              Your name (optional)
            </label>
            <input
              id="customerName"
              type="text"
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
              className="review-form-input"
              placeholder="e.g. Dr. Meera Singh"
            />
          </div>

          {/* Email */}
          <div className="review-form-field">
            <label htmlFor="email" className="review-form-label">
              Email (optional)
            </label>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="review-form-input"
              placeholder="you@example.com"
            />
          </div>

          {/* Feedback */}
          <div className="review-form-field">
            <label htmlFor="feedback" className="review-form-label">
              Your feedback (optional)
            </label>
            <textarea
              id="feedback"
              name="feedback"
              value={form.feedback}
              onChange={handleChange}
              rows={4}
              className="review-form-input review-form-textarea"
              placeholder="Tell us more about your experience..."
            />
          </div>

          {error && (
            <div className="review-form-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="review-form-submit">
            Submit Review
          </button>
        </form>
      </section>
    </div>
  );
};

export default ReviewForm;
