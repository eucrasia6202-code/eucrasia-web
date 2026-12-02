import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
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
      <div className="eu-page bl" aria-busy="true">
        <div className="eu-wrap bl-article">
          <div className="bl-skel bl-skel--line" /><div className="bl-skel bl-skel--title" /><div className="bl-skel" />
        </div>
      </div>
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
    <div className="eu-page bl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <article className="eu-wrap bl-article">
        <nav aria-label="Breadcrumb">
          <ol className="eu-breadcrumb">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/blogs">Blogs</Link></li>
            <li><span aria-current="page">{post.title}</span></li>
          </ol>
        </nav>

        <header className="bl-article__head">
          <p className="bl-meta">
            {post.tag && <span className="bl-tag">{post.tag}</span>}
            {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
          </p>
          <h1 className="bl-article__title">{post.title}</h1>
          {post.excerpt && <p className="eu-lead bl-article__dek">{post.excerpt}</p>}
        </header>

        {post.image && (
          <figure className="eu-figure bl-article__img">
            <img
              src={getOptimizedImageUrl(post.image, "detail")}
              alt={`${post.title} - Ayurvedic research and herbal medicine insights`}
              decoding="async"
              width={1200}
              height={675}
            />
          </figure>
        )}

        <div className="eu-prose">
          {post.content ? (
            <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }} />
          ) : (
            <p>{post.excerpt}</p>
          )}
        </div>

        <footer className="bl-article__foot">
          <Link to="/blogs" className="eu-btn eu-btn--line">Back to Blogs</Link>
          <Link to="/combo-packs" className="eu-link">Explore Combo Packs</Link>
        </footer>
      </article>
    </div>
  );
};

export default BlogPost;
