import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { ArrowRight, Calendar } from "lucide-react";

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cat, setCat] = useState("Todos");

  useEffect(() => {
    (async () => {
      try {
        const list = await base44.entities.Post.list();
        setPosts(list.filter((p) => p.active).sort((a, b) => new Date(b.published_date || b.created_date) - new Date(a.published_date || a.created_date)));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const cats = ["Todos", ...new Set(posts.map((p) => p.category).filter(Boolean))];
  const filtered = cat === "Todos" ? posts : posts.filter((p) => p.category === cat);

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-16">
      <div className="mb-10">
        <p className="font-mono text-xs tracking-widest text-white/40 mb-2">CONTEÚDO</p>
        <h1 className="font-display text-3xl md:text-4xl">Blog YOKO</h1>
        <p className="text-white/60 mt-2">Beleza, tecnologia e autocuidado — o ritual do futuro, em palavras.</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${cat === c ? "btn-holo" : "glass hover:bg-white/10"}`}>{c}</button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[...Array(3)].map((_, i) => <div key={i} className="h-72 glass rounded-2xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <p className="text-white/40 text-sm">Nenhum artigo publicado ainda.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <Link key={p.id} to={`/blog/${p.slug}`} className="group relative">
              <div className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"
                style={{ background: "linear-gradient(120deg, rgba(255,0,255,0.2), rgba(0,240,255,0.2))" }} />
              <div className="relative glass rounded-2xl overflow-hidden neon-glow transition-all h-full">
                {p.featured_image && (
                  <div className="aspect-[16/10] overflow-hidden">
                    <Image src={p.featured_image} alt={p.title} fittingType="fill" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                )}
                <div className="p-5 space-y-2">
                  {p.category && <span className="font-mono text-[0.6rem] tracking-widest text-primary">{p.category.toUpperCase()}</span>}
                  <h2 className="font-display text-lg leading-snug group-hover:holo-text transition-colors">{p.title}</h2>
                  {p.excerpt && <p className="text-sm text-white/50 line-clamp-2">{p.excerpt}</p>}
                  <div className="flex items-center justify-between pt-2 text-xs text-white/40">
                    <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(p.published_date || p.created_date).toLocaleDateString("pt-BR")}</span>
                    <span className="flex items-center gap-1 text-primary">Ler <ArrowRight size={12} /></span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}