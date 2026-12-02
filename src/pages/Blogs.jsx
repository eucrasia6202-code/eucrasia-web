import { useEffect } from "react";
import { Link } from "react-router-dom";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import "./Blogs.css";
import { updateSEO } from "../utils/seo";

const BLOGS_LIST_COLUMNS = "id, title, image, tag, excerpt, published_at";

// SEO: Blogs page meta
const BLOGS_SEO = {
  title: "Research Blog | Eucrasia",
  description: "Ayurvedic research, herbal medicine insights, botanical extracts & clinical herbal wellness from Eucrasia's specialized research team.",
  keywords: "ayurvedic research, herbal blog, botanical extracts, clinical ayurveda",
};

const Blogs = () => {
  const {
    data: blogs,
    loading,
    page,
    totalCount,
    totalPages,
    nextPage,
    prevPage,
    goToPage,
  } = usePaginatedFetch("blogs", BLOGS_LIST_COLUMNS, {
    orderBy: "published_at",
    orderAsc: false,
    cacheKey: "blogs:list",
    pageSize: 10,
  });

  useEffect(() => {
    const prevTitle = updateSEO(BLOGS_SEO, "/blogs");
    return () => { document.title = prevTitle; };
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getBlogUrl = (post) => `/blogs/${post.id}`;

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  // JSON-LD: Blog, Article, Organization, Breadcrumb
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Eucrasia",
    description: "Ayurvedic pharmaceutical company. Herbal medicine insights and botanical extracts.",
    url: baseUrl,
  };

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Eucrasia Ayurvedic Research Blog",
    description: "Ayurvedic research, herbal medicine insights, botanical extracts, and clinical herbal wellness.",
    url: `${baseUrl}/blogs`,
    publisher: { "@type": "Organization", name: "Eucrasia" },
    blogPost: blogs.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.published_at,
      author: { "@type": "Organization", name: "Eucrasia" },
      url: `${baseUrl}/blogs/${post.id}`,
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Blogs", item: `${baseUrl}/blogs` },
    ],
  };

  const [featured, ...rest] = blogs;
  const showFeatured = page === 1 && featured;
  const gridPosts = showFeatured ? rest : blogs;

  return (
    <div className="eu-page bl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <section className="eu-intro bl-intro">
        <div className="eu-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="eu-breadcrumb">
              <li><Link to="/">Home</Link></li>
              <li><span aria-current="page">Blogs</span></li>
            </ol>
          </nav>
          <h1 className="eu-h1 bl-title">Ayurvedic Research &amp; Herbal Medicine Insights</h1>
          <p className="eu-lead bl-lead">
            Botanical extracts, Ayurvedic formulations, and clinical herbal wellness. Doctor-reviewed insights from the
            Eucrasia research desk.
          </p>
        </div>
      </section>

      <section className="bl-list" aria-labelledby="blog-grid">
        <div className="eu-wrap">
          <h2 id="blog-grid" className="eu-sr">Latest Ayurvedic research and herbal medicine articles</h2>
          {loading ? (
            <div className="bl-grid" aria-busy="true" aria-live="polite">
              {[0, 1, 2].map((i) => <div key={i} className="bl-skel" />)}
            </div>
          ) : blogs.length === 0 ? (
            <p className="eu-body bl-empty">No blog posts found yet. Check back soon.</p>
          ) : (
            <>
              {showFeatured && (
                <article className="bl-feature" itemScope itemType="https://schema.org/BlogPosting">
                  <Link to={getBlogUrl(featured)} className="bl-feature__img" tabIndex={-1} aria-hidden="true">
                    {featured.image && (
                      <img src={getOptimizedImageUrl(featured.image, "detail")} alt="" decoding="async" />
                    )}
                  </Link>
                  <div className="bl-feature__body">
                    <p className="bl-meta">
                      {featured.tag && <span className="bl-tag">{featured.tag}</span>}
                      {featured.published_at && <time dateTime={featured.published_at}>{formatDate(featured.published_at)}</time>}
                    </p>
                    <h3 className="bl-feature__title" itemProp="headline">
                      <Link to={getBlogUrl(featured)}>{featured.title}</Link>
                    </h3>
                    {featured.excerpt && <p className="eu-body" itemProp="description">{featured.excerpt}</p>}
                    <Link to={getBlogUrl(featured)} className="eu-link">Read article</Link>
                  </div>
                </article>
              )}
              {gridPosts.length > 0 && (
                <div className="bl-grid">
                  {gridPosts.map((post) => (
                    <article key={post.id} className="bl-card" itemScope itemType="https://schema.org/BlogPosting">
                      <Link to={getBlogUrl(post)} className="bl-card__link">
                        <span className="bl-card__img">
                          {post.image && <img src={getOptimizedImageUrl(post.image, "card")} alt="" loading="lazy" decoding="async" />}
                        </span>
                        <span className="bl-meta">
                          {post.tag && <span className="bl-tag">{post.tag}</span>}
                          {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
                        </span>
                        <span className="bl-card__title" itemProp="headline">{post.title}</span>
                        {post.excerpt && <span className="bl-card__excerpt" itemProp="description">{post.excerpt}</span>}
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {totalPages > 1 && (
            <nav className="bl-pager" aria-label="Blog pagination">
              <button type="button" onClick={prevPage} disabled={page <= 1} className="eu-btn eu-btn--line eu-btn--sm">Previous</button>
              <span>Page {page} of {totalPages} ({totalCount} posts)</span>
              <button type="button" onClick={nextPage} disabled={page >= totalPages} className="eu-btn eu-btn--line eu-btn--sm">Next</button>
            </nav>
          )}
        </div>
      </section>

      <section className="eu-cta" aria-label="Explore more">
        <div className="eu-wrap eu-cta__grid">
          <div>
            <p className="eu-cta__title">From research to formulation</p>
            <p className="eu-cta__sub">See how our standardized extracts are made, or explore the range.</p>
          </div>
          <div className="eu-cta__actions">
            <Link to="/why-eucrasia" className="eu-btn eu-btn--light">Why Eucrasia</Link>
            <Link to="/combo-packs" className="eu-btn eu-btn--line bl-cta-line">Combo Packs</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Blogs;
