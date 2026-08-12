import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import ReactMarkdown from "react-markdown";
import { ShieldCheck } from "lucide-react";

const DEFAULT_CONTENT = `## Trocas e Devoluções — YOKO

A sua satisfação é prioridade. Esta política descreve de forma clara e transparente os prazos e condições para devoluções e trocas, em conformidade com o Código de Defesa do Consumidor (Lei nº 8.078/1990).

### Prazo de arrependimento (7 dias)

Você pode solicitar a devolução do produto em até **7 (sete) dias corridos** contados do recebimento, sem necessidade de justificativa. O reembolso ocorre no mesmo meio de pagamento utilizado na compra.

### Condições do produto

- O produto deve retornar em sua embalagem original, com todos os acessórios e etiquetas.
- Produtos de uso pessoal (cosméticos abertos) não podem ser devolvidos por questões de higiene, salvo defeito de fabricação.
- O frete de retorno por arrependimento é por conta da YOKO.

### Defeito de fabricação

Defeitos aparentes devem ser comunicados em até **7 dias** do recebimento. Após esse prazo, aplica-se a garantia legal de **90 dias** para produtos duráveis (acessórios).

### Como solicitar

1. Entre em contato pelo e-mail contato@yoko.com.br com o número do pedido.
2. Descreva o motivo e anexe fotos, se aplicável.
3. Receba as instruções de envio e o código de coleta.

### Reembolso

Após o recebimento e conferência do produto, o reembolso é processado em até **7 dias úteis**.`;

export default function PoliticaTrocas() {
  const [page, setPage] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const list = await base44.entities.InstitutionalPage.list();
        const found = list.find((p) => p.slug === "politica-de-trocas" && p.active);
        setPage(found || { title: "Política de Trocas e Devoluções", content: DEFAULT_CONTENT });
      } catch {
        setPage({ title: "Política de Trocas e Devoluções", content: DEFAULT_CONTENT });
      }
    })();
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-16">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-full neon-border flex items-center justify-center shrink-0">
          <ShieldCheck size={26} className="text-primary" />
        </div>
        <div>
          <p className="font-mono text-xs tracking-widest text-white/40">JURÍDICO • CONSUMIDOR</p>
          <h1 className="font-display text-2xl md:text-3xl">{page?.title || "Política de Trocas e Devoluções"}</h1>
        </div>
      </div>
      <div className="h-px holo-gradient mb-8" />
      <div className="prose prose-invert max-w-none text-white/70">
        <ReactMarkdown>{page?.content || DEFAULT_CONTENT}</ReactMarkdown>
      </div>
      <div className="mt-10 glass rounded-2xl p-5 flex items-center gap-3 text-sm text-white/50">
        <ShieldCheck size={18} className="text-accent shrink-0" />
        Em caso de dúvidas, consulte sempre o <Link to="/pagina/contato" className="text-primary underline">nosso atendimento</Link>. Esta política está em conformidade com a legislação brasileira de defesa do consumidor.
      </div>
    </div>
  );
}