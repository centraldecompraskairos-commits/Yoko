import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { formatBRL } from "@/lib/yokoConfig";
import { toast } from "@/components/ui/use-toast";
import { X, Truck } from "lucide-react";

const STATUSES = ["pendente", "pago", "processando", "enviado", "entregue", "cancelado"];

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const list = await base44.entities.Order.list();
      setOrders(list.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (o, status) => {
    await base44.entities.Order.update(o.id, { status });
    toast({ title: `Status: ${status}` });
    load();
    if (selected?.id === o.id) setSelected({ ...o, status });
  };

  const updateTracking = async (o, code) => {
    await base44.entities.Order.update(o.id, { tracking_code: code, status: "enviado" });
    toast({ title: "Rastreio atualizado" });
    load();
  };

  // SIMULATED fulfillment dispatch — see future-integration comments in Checkout.
  const triggerFulfillment = async (o) => {
    toast({
      title: "Fulfillment simulado",
      description: o.has_cj_items ? "Itens CJ seriam enviados à API da CJ." : "E-mail de pedido seria enviado ao fornecedor nacional."
    });
    await base44.entities.Order.update(o.id, { fulfillment_status: "enviado_ao_fornecedor" });
    load();
  };

  if (loading) return <div className="h-40 glass rounded-2xl animate-pulse" />;

  if (selected) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="flex justify-between mb-4">
          <h2 className="font-display text-xl">Pedido {selected.order_number}</h2>
          <button onClick={() => setSelected(null)} className="w-8 h-8 rounded-full glass flex items-center justify-center"><X size={16} /></button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p className="font-mono text-xs text-white/40">CLIENTE</p>
            <p>{selected.customer_name}</p>
            <p className="text-white/50">{selected.customer_email}</p>
            <p className="text-white/50">CPF: {selected.customer_cpf}</p>
            <p className="text-white/50">Tel: {selected.customer_phone}</p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs text-white/40">ENTREGA</p>
            <p>{selected.address}, {selected.number} {selected.complement}</p>
            <p className="text-white/50">{selected.district}, {selected.city} - {selected.state}</p>
            <p className="text-white/50">CEP: {selected.cep}</p>
          </div>
        </div>
        <div className="mt-6">
          <p className="font-mono text-xs text-white/40 mb-2">ITENS</p>
          <div className="space-y-2">
            {selected.items?.map((i, idx) => (
              <div key={idx} className="flex justify-between text-sm glass rounded-lg p-2">
                <span>{i.quantity}x {i.name} <span className="text-xs text-white/40">[{i.supplier_type}]</span></span>
                <span>{formatBRL(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex justify-between font-display">
          <span>Total</span><span className="holo-text">{formatBRL(selected.total)}</span>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="text-xs text-white/40 font-mono">STATUS</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {STATUSES.map((s) => (
                <button key={s} onClick={() => updateStatus(selected, s)}
                  className={`px-3 py-1.5 rounded-full text-xs capitalize ${selected.status === s ? "btn-holo" : "glass"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-white/40 font-mono">CÓDIGO DE RASTREIO</label>
            <div className="flex gap-2 mt-2">
              <input defaultValue={selected.tracking_code || ""} id="tracking"
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
              <button onClick={() => updateTracking(selected, document.getElementById("tracking").value)}
                className="btn-holo px-4 rounded-lg text-sm flex items-center gap-1"><Truck size={14} /> Salvar</button>
            </div>
          </div>
          <div className="glass rounded-xl p-3 text-sm">
            <p className="text-white/60">Fulfillment: <span className="capitalize">{selected.fulfillment_status?.replace(/_/g, " ") || "não iniciado"}</span></p>
            <button onClick={() => triggerFulfillment(selected)} className="mt-2 glass px-3 py-1.5 rounded-full text-xs">Disparar fulfillment (simulado)</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl mb-4">Pedidos ({orders.length})</h2>
      {orders.length === 0 ? <p className="text-white/40 text-sm">Nenhum pedido ainda.</p> : (
        <div className="space-y-2">
          {orders.map((o) => (
            <button key={o.id} onClick={() => setSelected(o)} className="w-full glass rounded-xl p-4 flex justify-between items-center hover:bg-white/5 text-left">
              <div>
                <p className="font-mono text-sm">{o.order_number}</p>
                <p className="text-xs text-white/40">{o.customer_name} • {new Date(o.created_date).toLocaleDateString("pt-BR")}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs glass px-2 py-0.5 rounded-full capitalize">{o.status}</span>
                  {o.has_cj_items && <span className="text-xs glass px-2 py-0.5 rounded-full text-primary">CJ</span>}
                  {o.has_national_items && <span className="text-xs glass px-2 py-0.5 rounded-full text-accent">Nacional</span>}
                </div>
              </div>
              <span className="font-display holo-text">{formatBRL(o.total)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}