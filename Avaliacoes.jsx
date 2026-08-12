import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Star, Quote } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { Image } from "@/components/ui/image";
import { Link } from "react-router-dom";

export default function Avaliacoes() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Todos");

  useEffect(() => {
    (async () => {
      try { setReviews(await base44.entities.Avaliacao.list()); }
      catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const products = useMemo(() => ["Todos", ...new Set(reviews.map((r) => r.product).filter(Boolean))], [reviews]);
  const filtered = filter === "Todos" ? reviews : reviews.filter((r) => r.product === filter);
  const avg = reviews.length ? (reviews.reduce((s, r) => s + (r.stars || 0), 0) / reviews.length).toFixed(1) : "—";

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-16">
      <div className="text-center mb-10">
        <p className="font-mono text-xs tracking-widest text-white/40 mb-2">CONFIANÇA</p>
        <h1 className="font-display text-3xl md:text-4xl">Avaliações de quem confia na YOKO</h1>
        <p className="text-white/60 mt-3">Nota média <span className="holo-text font-display text-xl">{avg}</span> de 5 • {reviews.length} avaliações</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {products.map((p) => (
          <button key={p} onClick={() => setFilter(p)}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${filter === p ? "btn-holo" : "glass hover:bg-white/10"}`}>{p}</button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[...Array(3)].map((_, i) => <div key={i} className="h-56 glass rounded-2xl animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((r) => (
            <div key={r.id} className="group relative">
              <div className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl"
                style={{ background: "linear-gradient(120deg, rgba(255,0,255,0.25), rgba(0,240,255,0.25))" }} />
              <div className="relative glass rounded-2xl p-6 h-full neon-glow transition-all">
                <Quote size={24} className="text-primary/40 mb-3" />
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className={i < (r.stars || 0) ? "fill-primary text-primary" : "text-white/20"} />
                  ))}
                </div>
                <p className="text-sm text-white/70 mb-4">"{r.text}"</p>
                <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                  {r.photo ? (
                    <Image src={r.photo} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full btn-holo flex items-center justify-center font-display">{r.name?.[0]}</div>
                  )}
                  <div>
                    <p className="text-sm font-medium">{r.name}</p>
                    {r.product && <p className="text-xs text-white/40">{r.product}</p>}
                  </div>
                  {r.is_demo && <span className="ml-auto text-[0.55rem] font-mono glass px-2 py-0.5 rounded-full">DEMO</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center mt-12">
        <button onClick={() => toast({ title: "Formulário em breve", description: "Em breve você poderá deixar sua avaliação por aqui." })}
          className="btn-holo px-8 py-3 rounded-full">Deixe sua avaliação</button>
        <p className="text-xs text-white/40 mt-3">Avaliações demo são exemplos — substitua-as pelo painel admin.</p>
      </div>
    </div>
  );
}