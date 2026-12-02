import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { StarIcon } from "../components/Icons";
import { supabase } from "../supabaseClient";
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

  const rated = reviews.filter((r) => r.rating);
  const average = rated.length ? (rated.reduce((n, r) => n + r.rating, 0) / rated.length).toFixed(1) : null;

  return (
    <div className="eu-page rv">
      <section className="eu-intro rv-intro">
        <div className="eu-wrap rv-intro__grid">
          <div>
            <nav aria-label="Breadcrumb">
              <ol className="eu-breadcrumb">
                <li><Link to="/">Home</Link></li>
                <li><span aria-current="page">Reviews</span></li>
              </ol>
            </nav>
            <h1 className="eu-h1">What our customers say</h1>
            <p className="eu-lead">
              Real feedback from doctors and patients who trust Eucrasia for clinical-grade Ayurvedic formulations.
            </p>
            <Link to="/review" className="eu-btn eu-btn--solid">Share your experience</Link>
          </div>
          {average && (
            <div className="rv-score" aria-label={`Average rating ${average} out of 5 from ${rated.length} reviews`}>
              <p className="rv-score__num">{average}</p>
              <div className="rv-stars" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} className="rv-star" />)}
              </div>
              <p className="rv-score__count">From {rated.length} {rated.length === 1 ? "review" : "reviews"}</p>
            </div>
          )}
        </div>
      </section>

      <section className="eu-sec rv-list" aria-label="Reviews">
        <div className="eu-wrap">
          {loading ? (
            <div className="rv-grid" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="rv-skel" />)}</div>
          ) : reviews.length === 0 ? (
            <div className="rv-empty">
              <p className="eu-body">No reviews yet. Be the first to share your experience!</p>
              <Link to="/review" className="eu-btn eu-btn--solid">Submit a review</Link>
            </div>
          ) : (
            <div className="rv-grid">
              {reviews.map((r) => (
                <figure key={r.id} className="rv-card" itemScope itemType="https://schema.org/Review">
                  <div className="rv-stars" aria-label={`Rated ${r.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon key={i} className={`rv-star${i < r.rating ? "" : " is-off"}`} />
                    ))}
                  </div>
                  {r.feedback && <blockquote className="rv-card__text" itemProp="reviewBody">{r.feedback}</blockquote>}
                  <figcaption className="rv-card__who">
                    <span itemProp="author" itemScope itemType="https://schema.org/Person">
                      <span itemProp="name" className="rv-card__name">{r.customer_name || "Verified customer"}</span>
                    </span>
                    {r.tablet_names && <span className="rv-card__product">{r.tablet_names}</span>}
                    <meta itemProp="datePublished" content={r.created_at} />
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Reviews;
