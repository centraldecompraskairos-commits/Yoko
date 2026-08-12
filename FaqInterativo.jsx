import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Search, ChevronDown, MessageCircle, Package, CreditCard, Truck, Sparkles, RefreshCw, HelpCircle } from "lucide-react";

const CAT_ICONS = { Pedidos: Package, Pagamento: CreditCard, Envio: Truck, Produtos: Sparkles, Trocas: RefreshCw, Geral: HelpCircle };

export default function FaqInterativo() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(null);
  const [activeCat, setActiveCat] = useState("Todos");

  useEffect(() => {
    (async () => {
      try {
        const list = await base44.entities.FAQ.list();
        setFaqs(list.filter((f) => f.active).sort((a, b) => (a.order || 0) - (b.order || 0)));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const cats = useMemo(() => ["Todos", ...new Set(faqs.map((f) => f.category))], [faqs]);
  const filtered = faqs.filter((f) => {
    const matchCat = activeCat === "Todos" || f.category === activeCat;
    const q = search.toLowerCase();
    const matchSearch = !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-16">
      <div className="text-center mb-10">
        <p className="font-mono text-xs tracking-widest text-white/40 mb-2">AUTOATENDIMENTO</p>
        <h1 className="font-display text-3xl md:text-4xl">Perguntas frequentes</h1>
        <p className="text-white/60 mt-2">Tudo o que você precisa saber sobre a YOKO.</p>
      </div>

      <div className="relative mb-6">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar pergunta..."
          className="w-full bg-white/5 border border-white/10 rounded-full pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-primary" />
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {cats.map((c) => {
          const Icon = CAT_ICONS[c];
          return (
            <button key={c} onClick={() => setActiveCat(c)}
              className={`px-4 py-1.5 rounded-full text-sm flex items-center gap-1.5 transition-all ${activeCat === c ? "btn-holo" : "glass hover:bg-white/10"}`}>
              {Icon && <Icon size={13} />} {c}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 glass rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-white/40 text-sm">Nenhuma pergunta encontrada.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((f) => {
            const Icon = CAT_ICONS[f.category] || HelpCircle;
            const isOpen = open === f.id;
            return (
              <div key={f.id} className="glass rounded-xl overflow-hidden">
                <button onClick={() => setOpen(isOpen ? null : f.id)} className="w-full flex items-center gap-3 p-4 text-left">
                  <Icon size={16} className="text-primary shrink-0" />
                  <span className="flex-1 text-sm font-medium">{f.question}</span>
                  <ChevronDown size={16} className={`text-white/40 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && <div className="px-4 pb-4 pl-11 text-sm text-white/60 whitespace-pre-line">{f.answer}</div>}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-12 glass rounded-2xl p-6 text-center">
        <MessageCircle size={24} className="text-primary mx-auto mb-3" />
        <h3 className="font-display text-lg">Não encontrou o que procurava?</h3>
        <p className="text-sm text-white/50 mt-1 mb-4">Nossa equipe está pronta para ajudar.</p>
        <Link to="/pagina/contato" className="btn-holo px-6 py-2.5 rounded-full inline-flex items-center gap-2 text-sm">Fale conosco</Link>
      </div>
    </div>
  );
}