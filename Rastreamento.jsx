import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Search, Truck, Package, CheckCircle2, Clock } from "lucide-react";
import { formatBRL } from "@/lib/yokoConfig";

export default function Rastreamento() {
  const [intro, setIntro] = useState({ intro_text: "", instructions: "" });
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const list = await base44.entities.TextoRastreamento.list();
        if (list[0]) setIntro(list[0]);
      } catch (e) { console.error(e); }
    })();
  }, []);

  const consult = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const orders = await base44.entities.Order.list();
      const found = orders.find(
        (o) =>
          o.order_number?.toLowerCase() === query.toLowerCase() ||
          o.customer_cpf?.replace(/\D/g, "") === query.replace(/\D/g, "")
      );
      setResult(found || null);
    } catch (e) {
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const statusFlow = ["pendente", "pago", "processando", "enviado", "entregue"];
  const statusIcons = { pendente: Clock, pago: CheckCircle2, processando: Package, enviado: Truck, entregue: CheckCircle2 };

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-16">
      <p className="font-mono text-xs tracking-widest text-white/40 mb-2">ATENDIMENTO</p>
      <h1 className="font-display text-3xl md:text-4xl mb-4">Rastreamento</h1>
      {intro.intro_text && <p className="text-white/60 mb-6">{intro.intro_text}</p>}

      <form onSubmit={consult} className="glass rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Número do pedido ou CPF"
              className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-primary" />
          </div>
          <button type="submit" disabled={loading || !query} className="btn-holo px-8 py-3 rounded-full text-sm font-medium disabled:opacity-40">
            {loading ? "Consultando..." : "Consultar"}
          </button>
        </div>
        {intro.instructions && <p className="text-xs text-white/40 mt-3">{intro.instructions}</p>}
      </form>

      {searched && !loading && (
        <div>
          {!result ? (
            <div className="glass rounded-2xl p-8 text-center text-white/50">
              Nenhum pedido encontrado com esse dado. Confira o número ou CPF e tente novamente.
            </div>
          ) : (
            <div className="glass rounded-2xl p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-mono text-xs text-white/40">PEDIDO</p>
                  <p className="font-display text-lg">{result.order_number}</p>
                  <p className="text-sm text-white/50">{result.customer_name}</p>
                </div>
                <span className="text-sm glass px-3 py-1 rounded-full capitalize">{result.status}</span>
              </div>

              {/* Status flow */}
              <div className="flex items-center justify-between gap-2">
                {statusFlow.map((s, i) => {
                  const Icon = statusIcons[s];
                  const reached = statusFlow.indexOf(result.status) >= i;
                  return (
                    <div key={s} className="flex-1 text-center">
                      <div className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center ${reached ? "btn-holo" : "glass"}`}>
                        <Icon size={14} />
                      </div>
                      <p className={`text-[0.6rem] mt-1 capitalize ${reached ? "text-white" : "text-white/30"}`}>{s}</p>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-white/50">Total</span><span className="font-display holo-text">{formatBRL(result.total)}</span></div>
                <div className="flex justify-between"><span className="text-white/50">Itens</span><span>{result.items?.length || 0}</span></div>
                <div className="flex justify-between"><span className="text-white/50">Código de rastreio</span>
                  <span className="font-mono text-xs">{result.tracking_code || "Ainda não disponível"}</span>
                </div>
                {result.tracking_code && (
                  <a href="#" className="block text-center text-sm text-primary underline mt-2">
                    Acompanhar na transportadora (link real em breve)
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}