import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import ReactMarkdown from "react-markdown";
import { toast } from "@/components/ui/use-toast";

// Default content fallbacks for key institutional pages.
const DEFAULTS = {
  sobre: {
    title: "Sobre a YOKO",
    content: "## A origem\n\nYOKO nasce da intersecção entre **beleza, tecnologia e autocuidado**. Acreditamos que o ritual de cuidar de si merece a elegância do futuro.\n\n## Nossa missão\n\nCurar e conectar produtos que transformam o autocuidado em uma experiência etérea, científica e profundamente pessoal.\n\n## Tech Express\n\nMais que uma loja, um ecossistema onde a alta ciência da beleza encontra o pulso etéreo do futuro."
  },
  faq: {
    title: "Perguntas frequentes",
    content: "## Pedidos\n\n**Quanto tempo leva a entrega?**\nProdutos nacionais: 5-10 dias úteis. Importados: 15-30 dias úteis.\n\n**Como rastrear meu pedido?**\nVocê receberá o código de rastreio por e-mail assim que o pedido for despachado.\n\n## Pagamento\n\n**Quais formas de pagamento?**\nEm breve aceitaremos cartões via Mercado Pago e Pix.\n\n## Trocas\n\n**Posso trocar meu produto?**\nSim, em até 7 dias após o recebimento. Consulte nossa política de trocas."
  },
  contato: {
    title: "Contato",
    content: "## Fale com a YOKO\n\nE-mail: contato@yoko.com.br\n\nAtendimento: seg a sex, 9h às 18h.\n\nUse o formulário abaixo para nos enviar uma mensagem."
  },
  "politica-de-privacidade": { title: "Política de Privacidade", content: "## Privacidade\n\nTratamos seus dados com respeito. Coletamos apenas o necessário para processar pedidos e melhorar sua experiência." },
  "termos-de-uso": { title: "Termos de Uso", content: "## Termos\n\nAo usar a loja YOKO você concorda com nossos termos de serviço." },
  "politica-de-trocas": { title: "Trocas e Devoluções", content: "## Trocas\n\nVocê pode solicitar troca em até 7 dias após o recebimento." }
};

export default function Institutional() {
  const { slug } = useParams();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await base44.entities.InstitutionalPage.list();
        const found = list.find((p) => p.slug === slug && p.active);
        setPage(found || DEFAULTS[slug] || { title: slug, content: "Página em construção." });
      } catch {
        setPage(DEFAULTS[slug] || { title: slug, content: "Página em construção." });
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  const submitContact = async (e) => {
    e.preventDefault();
    setSending(true);
    // NOTE: SendEmail reaches registered app users only. Contact form is simulated.
    // Future: integrate with email provider or support ticketing.
    setTimeout(() => {
      toast({ title: "Mensagem enviada (simulada)", description: "Responderemos em breve." });
      setForm({ name: "", email: "", message: "" });
      setSending(false);
    }, 800);
  };

  if (loading) return <div className="max-w-3xl mx-auto px-5 py-20"><div className="h-64 rounded-2xl glass animate-pulse" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-16">
      <p className="font-mono text-xs tracking-widest text-white/40 mb-2">YOKO • INSTITUCIONAL</p>
      <h1 className="font-display text-3xl md:text-4xl mb-8">{page.title}</h1>
      <div className="prose prose-invert max-w-none text-white/70">
        <ReactMarkdown>{page.content}</ReactMarkdown>
      </div>

      {slug === "contato" && (
        <form onSubmit={submitContact} className="mt-10 glass rounded-2xl p-6 space-y-4 max-w-lg">
          <h2 className="font-display text-lg">Envie uma mensagem</h2>
          <input required placeholder="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          <input required type="email" placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          <textarea required placeholder="Mensagem" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          <button type="submit" disabled={sending} className="btn-holo px-6 py-2.5 rounded-full text-sm disabled:opacity-50">
            {sending ? "Enviando..." : "Enviar"}
          </button>
        </form>
      )}
    </div>
  );
}