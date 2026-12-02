import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon } from "../components/Icons";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import ParallaxSection from "../components/ParallaxSection";
import Reveal from "../components/Reveal";
import blogHeroImage from "../assets/optimized/blog h.jpg";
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

  return (
    <main className="blogs-page bg-white text-slate-900" role="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <header aria-label="Blogs hero">
        <ParallaxSection
          backgroundImage={blogHeroImage}
          strength={200}
          overlay="bg-emerald-950/55"
          className="min-h-[50vh]"
        >
          <div className="mx-auto flex min-h-[50vh] max-w-6xl flex-col justify-center px-6 py-20 text-white">
            <nav aria-label="Breadcrumb" className="text-sm text-emerald-100/80">
              <Link to="/" className="hover:text-white">Home</Link>
              <span className="mx-2"><ArrowRightIcon className="w-3 h-3 inline" /></span>
              <span className="text-white">Blogs</span>
            </nav>
            <span className="chip-pill mt-4">Blogs</span>
            <h1 className="mt-6 text-4xl font-semibold md:text-5xl font-serif">
              Ayurvedic Research & Herbal Medicine Insights
            </h1>
            <p className="mt-4 max-w-2xl text-base text-emerald-50/90">
              Botanical extracts, Ayurvedic formulations, and clinical herbal wellness. Doctor-reviewed insights from the Eucrasia research desk.
            </p>
          </div>
        </ParallaxSection>
      </header>

      <section className="section-spacing mx-auto max-w-6xl px-6" aria-labelledby="blog-grid">
        <h2 id="blog-grid" className="sr-only">Latest Ayurvedic research and herbal medicine articles</h2>
        {loading ? (
          <div className="py-20 text-center text-slate-500" aria-live="polite">Loading insights...</div>
        ) : blogs.length === 0 ? (
          <div className="py-20 text-center text-slate-500">No blog posts found yet. Check back soon.</div>
        ) : (
          <Reveal useStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((post) => (
              <article
                key={post.id}
                className="card-base flex flex-col p-6"
                itemScope
                itemType="https://schema.org/BlogPosting"
              >
                <Link to={getBlogUrl(post)} className="block group">
                  <div className="relative mb-5 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-emerald-50 shadow-sm transition-shadow group-hover:shadow-md">
                    {post.image ? (
                      <img
                        src={getOptimizedImageUrl(post.image, "card")}
                        alt={`${post.title} - Ayurvedic research and herbal medicine insights from Eucrasia`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                        width={400}
                        height={192}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-emerald-100 text-emerald-800">No Image</div>
                    )}
                  </div>
                </Link>
                <span className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                  {post.tag}
                </span>
                <h2 className="mt-3 text-lg font-semibold">
                  <Link to={getBlogUrl(post)} className="hover:text-emerald-700">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-slate-600 line-clamp-3" itemProp="description">
                  {post.excerpt}
                </p>
                <time
                  className="mt-6 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
                  dateTime={post.published_at}
                  itemProp="datePublished"
                >
                  {formatDate(post.published_at)}
                </time>
              </article>
            ))}
          </Reveal>
        )}

        {totalPages > 1 && (
          <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Blog pagination">
            <button
              type="button"
              onClick={prevPage}
              disabled={page <= 1}
              className="rounded-lg border border-emerald-200 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm text-slate-600">
              Page {page} of {totalPages} ({totalCount} posts)
            </span>
            <button
              type="button"
              onClick={nextPage}
              disabled={page >= totalPages}
              className="rounded-lg border border-emerald-200 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </nav>
        )}
      </section>

      <section className="section-spacing mx-auto max-w-6xl px-6">
        <div className="card-base flex flex-col items-center justify-between gap-6 p-10 text-center md:flex-row md:text-left">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Stay in the loop
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Subscribe for monthly research highlights and product updates.
            </p>
          </div>
          <button
            type="button"
            className="rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white"
            aria-label="Subscribe for blog updates"
          >
            Notify Me
          </button>
        </div>
      </section>

      {/* Internal Links */}
      <section className="section-spacing mx-auto max-w-6xl px-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Explore More</h2>
        <nav className="flex flex-wrap gap-4" aria-label="Related pages">
          <Link to="/about" className="inline-flex rounded-full border border-emerald-200 px-5 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50">
            About Eucrasia — Research & quality
          </Link>
          <Link to="/doctors" className="inline-flex rounded-full border border-emerald-200 px-5 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50">
            D2D
          </Link>
          <Link to="/combo-packs" className="inline-flex rounded-full border border-emerald-200 px-5 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50">
            Combo Packs
          </Link>
        </nav>
      </section>
    </main>
  );
};

export default Blogs;
