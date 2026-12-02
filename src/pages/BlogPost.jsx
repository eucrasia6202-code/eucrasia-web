import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowRightIcon, ArrowLeftIcon } from "../components/Icons";
import { supabase } from "../supabaseClient";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import DOMPurify from "dompurify";
import "./Blogs.css";
import { updateSEO } from "../utils/seo";

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const { fetchWithCoalescing } = await import("../utils/fetchCache");
        const data = await fetchWithCoalescing(`blog:${id}`, async () => {
          const { data: result, error } = await supabase
            .from("blogs")
            .select("id, title, image, tag, excerpt, content, published_at")
            .eq("id", id)
            .single();
          if (error || !result) throw new Error(error?.message || "Not found");
          return result;
        });
        setPost(data);
      } catch (err) {
        console.error("Error fetching blog:", err);
        navigate("/blogs", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, navigate]);

  useEffect(() => {
    if (!post) return;
    const desc = post.excerpt || `${post.title} - Ayurvedic research and herbal medicine insights from Eucrasia.`;
    const postSEO = {
      title: `${post.title} | Eucrasia Blog`,
      description: desc,
      keywords: `blog, ${post.tag}, ${post.title}`,
      type: "article"
    };

    const prevTitle = updateSEO(postSEO, `/blogs/${id}`);
    return () => { document.title = prevTitle; };
  }, [post, id]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <main className="blogs-page bg-white text-slate-900 min-h-[50vh] flex items-center justify-center">
        <div className="text-slate-500">Loading...</div>
      </main>
    );
  }

  if (!post) return null;

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    author: { "@type": "Organization", name: "Eucrasia" },
    publisher: { "@type": "Organization", name: "Eucrasia" },
    url: `${baseUrl}/blogs/${id}`,
    image: post.image || undefined,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Blogs", item: `${baseUrl}/blogs` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${baseUrl}/blogs/${id}` },
    ],
  };

  return (
    <main className="blogs-page bg-white text-slate-900" role="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <article className="mx-auto max-w-3xl px-6 py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500 mb-6">
          <Link to="/" className="hover:text-emerald-700">Home</Link>
          <span className="mx-2"><ArrowRightIcon className="w-3 h-3 inline" /></span>
          <Link to="/blogs" className="hover:text-emerald-700">Blogs</Link>
          <span className="mx-2"><ArrowRightIcon className="w-3 h-3 inline" /></span>
          <span className="text-slate-900">{post.title}</span>
        </nav>

        <span className="text-xs uppercase tracking-[0.2em] text-emerald-700">{post.tag}</span>
        <h1 className="mt-4 text-3xl font-semibold md:text-4xl">{post.title}</h1>
        <time
          className="mt-4 block text-sm text-slate-500"
          dateTime={post.published_at}
        >
          {formatDate(post.published_at)}
        </time>

        {post.image && (
          <div className="mt-8 overflow-hidden rounded-2xl bg-emerald-50">
            <img
              src={getOptimizedImageUrl(post.image, "detail")}
              alt={`${post.title} - Ayurvedic research and herbal medicine insights`}
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-cover"
              width={800}
              height={450}
            />
          </div>
        )}

        <div className="mt-8 prose prose-slate max-w-none">
          {post.content ? (
            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }} />
          ) : (
            <p className="text-slate-600">{post.excerpt}</p>
          )}
        </div>

        <Link
          to="/blogs"
          className="mt-10 inline-flex items-center gap-2 rounded-full border border-emerald-200 px-5 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50"
        >
          <ArrowLeftIcon className="w-4 h-4" /> Back to Blogs
        </Link>
      </article>
    </main>
  );
};

export default BlogPost;
