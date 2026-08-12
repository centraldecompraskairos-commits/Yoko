import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import ReactMarkdown from "react-markdown";
import { Image } from "@/components/ui/image";
import { ArrowLeft, Calendar, Share2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

export default function BlogArticle() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const list = await base44.entities.Post.list();
        setPost(list.find((p) => p.slug === slug && p.active) || null);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [slug]);

  const share = () => {
    if (navigator.share) navigator.share({ title: post.title, url: window.location.href });
    else { navigator.clipboard?.writeText(window.location.href); toast({ title: "Link copiado" }); }
  };

  if (loading) return <div className="max-w-3xl mx-auto px-5 py-20"><div className="h-96 glass rounded-2xl animate-pulse" /></div>;
  if (!post) return <div className="max-w-3xl mx-auto px-5 py-20 text-center text-white/50">Artigo não encontrado. <Link to="/blog" className="text-primary underline">Voltar ao blog</Link></div>;

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-12">
      <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white mb-6"><ArrowLeft size={14} /> Blog</Link>
      {post.category && <p className="font-mono text-xs tracking-widest text-primary mb-2">{post.category.toUpperCase()}</p>}
      <h1 className="font-display text-3xl md:text-4xl mb-4">{post.title}</h1>
      <div className="flex items-center justify-between text-sm text-white/40 mb-8">
        <span className="flex items-center gap-2"><Calendar size={14} /> {new Date(post.published_date || post.created_date).toLocaleDateString("pt-BR")} {post.author && `• ${post.author}`}</span>
        <button onClick={share} className="flex items-center gap-1 hover:text-white"><Share2 size={14} /> Compartilhar</button>
      </div>
      {post.featured_image && (
        <div className="rounded-2xl overflow-hidden mb-8 aspect-[16/9]">
          <Image src={post.featured_image} alt={post.title} fittingType="fill" className="w-full h-full object-cover" />
        </div>
      )}
      {post.excerpt && <p className="text-lg text-white/70 mb-6">{post.excerpt}</p>}
      <div className="prose prose-invert max-w-none text-white/70">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>
      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-white/10">
          {post.tags.map((t) => <span key={t} className="text-xs glass px-3 py-1 rounded-full text-white/50">#{t}</span>)}
        </div>
      )}
    </div>
  );
}