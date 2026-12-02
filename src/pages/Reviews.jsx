import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ParallaxSection from "../components/ParallaxSection";
import { StarIcon, ArrowRightIcon } from "../components/Icons";
import { supabase } from "../supabaseClient";
import Reveal from "../components/Reveal";
import "./Reviews.css";
import { updateSEO } from "../utils/seo";

const REVIEWS_SEO = {
  title: "Customer Reviews | Eucrasia",
  description: "Read real reviews and testimonials from doctors and patients who trust Eucrasia's clinical-grade Ayurvedic formulations.",
  keywords: "eucrasia reviews, ayurvedic testimonials, customer feedback, herbal medicine reviews",
};

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const prevTitle = updateSEO(REVIEWS_SEO, "/reviews");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data, error } = await supabase
          .from("reviews")
          .select("id, customer_name, tablet_names, rating, feedback, created_at")
          .eq("approved", true)
          .not("rating", "is", null)
          .order("created_at", { ascending: false });

        if (error) throw error;
        setReviews(data || []);
      } catch (err) {
        console.error(err);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  return (
    <main className="reviews-page bg-white text-slate-900" role="main">
      <ParallaxSection
        backgroundImage="/images/contact-hero.jpg"
        strength={200}
        overlay="bg-emerald-950/55"
        className="min-h-[50vh]"
      >
        <div className="mx-auto flex min-h-[50vh] max-w-6xl flex-col justify-center px-6 py-20 text-white">
          <span className="chip-pill">Reviews</span>
          <h1 className="mt-6 text-4xl font-semibold md:text-5xl">
            What our customers say
          </h1>
          <p className="mt-4 max-w-2xl text-base text-emerald-50/90">
            Real feedback from doctors and patients who trust Eucrasia for clinical-grade Ayurvedic formulations.
          </p>
        </div>
      </ParallaxSection>

      <section className="reviews-section section-spacing mx-auto max-w-6xl px-6">
        {loading ? (
          <div className="reviews-loading" aria-live="polite">
            Loading reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="reviews-empty">
            <p>No reviews yet. Be the first to share your experience!</p>
            <Link to="/review" className="reviews-empty-cta">
              Submit a review <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            <Reveal useStagger className="reviews-grid">
              {reviews.map((r) => (
                <article
                  key={r.id}
                  className="reviews-testimonial-card"
                  itemScope
                  itemType="https://schema.org/Review"
                >
                  <div className="reviews-quote-mark" aria-hidden="true">"</div>
                  <p className="reviews-testimonial-text" itemProp="reviewBody">
                    {r.feedback || "Thank you for your feedback."}
                  </p>
                  <div className="reviews-stars" aria-hidden="true">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <StarIcon key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <div className="reviews-author">
                    <span itemProp="author" itemScope itemType="https://schema.org/Person">
                      <span itemProp="name">
                        {r.customer_name || "Anonymous"}
                      </span>
                    </span>
                    {r.tablet_names && (
                      <span className="reviews-tablet">{r.tablet_names}</span>
                    )}
                    <meta itemProp="datePublished" content={r.created_at} />
                  </div>
                </article>
              ))}
            </Reveal>
            <div className="reviews-cta-wrap">
              <Link to="/review" className="reviews-cta">
                Share your experience <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default Reviews;
