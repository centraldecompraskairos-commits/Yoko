import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useCart } from "@/lib/cartContext";
import { formatBRL } from "@/lib/yokoConfig";
import { toast } from "@/components/ui/use-toast";
import { Check, Lock, Truck, CreditCard } from "lucide-react";

const STEPS = ["Identificação", "Entrega", "Pagamento"];

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", cpf: "", phone: "",
    cep: "", address: "", number: "", complement: "", district: "", city: "", state: "",
    shippingMethod: "padrao"
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Real CEP lookup via public ViaCEP API (no key required).
  const lookupCep = async () => {
    if (form.cep.replace(/\D/g, "").length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${form.cep.replace(/\D/g, "")}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setForm((f) => ({ ...f, address: data.logradouro, district: data.bairro, city: data.localidade, state: data.uf }));
      }
    } catch (e) { /* ignore — user fills manually */ }
  };

  // SIMULATED shipping. Future: integrate carrier APIs (Correios, transportadoras).
  const shippingCost = form.shippingMethod === "express" ? 39.9 : 24.9;
  const total = subtotal + (step >= 1 ? shippingCost : 0);

  const validateStep = () => {
    if (step === 0) return form.name && form.email && form.cpf && form.phone;
    if (step === 1) return form.cep && form.address && form.number && form.city && form.state;
    return true;
  };

  const placeOrder = async () => {
    setSubmitting(true);
    try {
      const hasCj = items.some((i) => i.supplier_type === "CJ");
      const hasNational = items.some((i) => i.supplier_type === "Nacional");
      const orderNumber = `YOKO-${Date.now().toString().slice(-8)}`;

      const order = await base44.entities.Order.create({
        order_number: orderNumber,
        customer_name: form.name,
        customer_email: form.email,
        customer_cpf: form.cpf,
        customer_phone: form.phone,
        cep: form.cep, address: form.address, number: form.number,
        complement: form.complement, district: form.district,
        city: form.city, state: form.state,
        items: items.map((i) => ({
          product_id: i.product_id, name: i.name, sku: i.sku,
          price: i.price, quantity: i.quantity, image: i.image,
          supplier_type: i.supplier_type, supplier_id: i.supplier_id, supplier_sku: i.supplier_sku
        })),
        subtotal, shipping: shippingCost, total,
        status: "pendente", payment_status: "pending",
        payment_method: "mercado_pago_simulado",
        shipping_method: form.shippingMethod,
        has_cj_items: hasCj, has_national_items: hasNational,
        fulfillment_status: "nao_iniciado"
      });

      // ============================================================
      // FUTURE INTEGRATION HOOK (do not remove this comment block):
      // 1. MERCADO PAGO: replace simulation with SDK Bricks / Preference
      //    creation using MERCADO_PAGO_ACCESS_TOKEN (server-side).
      //    On payment approval webhook -> update order.payment_status='paid',
      //    order.status='pago', then trigger fulfillment.
      // 2. CJ DROPSHIPPING: when payment confirmed, call serverless fn
      //    that maps YOKO SKUs -> CJ SKUs and POSTs to CJ /orders endpoint.
      // 3. NATIONAL SUPPLIORS: send purchase-order email to supplier
      //    (configure ADMIN_PASSPHRASE / supplier.contact_email).
      // 4. Stock sync (cron) + 5. tracking auto-update.
      // ============================================================

      toast({
        title: "Pedido criado (simulado)",
        description: `Pagamento será integrado em breve. Pedido ${orderNumber}.`
      });
      clear();
      navigate(`/conta?order=${orderNumber}`);
    } catch (e) {
      console.error(e);
      toast({ title: "Erro ao criar pedido", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">Carrinho vazio</h1>
        <p className="text-white/50">Adicione produtos antes de finalizar.</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-10">
      <h1 className="font-display text-3xl mb-8">Checkout</h1>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${i <= step ? "text-white" : "text-white/30"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${i < step ? "btn-holo" : i === step ? "neon-border" : "glass"}`}>
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span className="text-sm hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? "holo-gradient" : "bg-white/10"}`} />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Step 0: Identification */}
          {step === 0 && (
            <div className="glass rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl flex items-center gap-2"><Lock size={18} className="text-primary" /> Identificação</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Nome completo" value={form.name} onChange={(v) => set("name", v)} />
                <Field label="E-mail" type="email" value={form.email} onChange={(v) => set("email", v)} />
                <Field label="CPF" value={form.cpf} onChange={(v) => set("cpf", v)} />
                <Field label="Telefone" value={form.phone} onChange={(v) => set("phone", v)} />
              </div>
            </div>
          )}

          {/* Step 1: Shipping */}
          {step === 1 && (
            <div className="glass rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl flex items-center gap-2"><Truck size={18} className="text-primary" /> Entrega</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="text-xs text-white/40 font-mono">CEP</label>
                  <div className="flex gap-2">
                    <input value={form.cep} onChange={(e) => set("cep", e.target.value)} onBlur={lookupCep} placeholder="00000-000"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <Field label="Endereço" value={form.address} onChange={(v) => set("address", v)} />
                </div>
                <Field label="Número" value={form.number} onChange={(v) => set("number", v)} />
                <Field label="Complemento" value={form.complement} onChange={(v) => set("complement", v)} />
                <Field label="Bairro" value={form.district} onChange={(v) => set("district", v)} />
                <Field label="Cidade" value={form.city} onChange={(v) => set("city", v)} />
                <Field label="Estado" value={form.state} onChange={(v) => set("state", v)} />
              </div>
              <div className="space-y-2 pt-2">
                <h4 className="font-mono text-xs tracking-widest text-white/40">OPÇÃO DE ENVIO</h4>
                {[
                  { id: "padrao", label: "Padrão", desc: "5-10 dias úteis", price: 24.9 },
                  { id: "express", label: "Expresso", desc: "2-4 dias úteis", price: 39.9 }
                ].map((opt) => (
                  <button key={opt.id} onClick={() => set("shippingMethod", opt.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${form.shippingMethod === opt.id ? "neon-border" : "glass border-white/10"}`}>
                    <div className="text-left"><p className="text-sm">{opt.label}</p><p className="text-xs text-white/40">{opt.desc}</p></div>
                    <span className="text-sm holo-text font-display">{formatBRL(opt.price)}</span>
                  </button>
                ))}
                <p className="text-xs text-white/30">Frete simulado. Integração com transportadoras em breve.</p>
              </div>
            </div>
          )}

          {/* Step 2: Payment (SIMULATED) */}
          {step === 2 && (
            <div className="glass rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-xl flex items-center gap-2"><CreditCard size={18} className="text-primary" /> Pagamento</h2>
              <div className="btn-holo rounded-xl p-4 text-center">
                <p className="font-medium">Mercado Pago</p>
                <p className="text-xs opacity-80 mt-1">Integração ativa em breve</p>
              </div>
              <div className="glass rounded-xl p-4 border border-dashed border-white/20 text-center">
                <p className="text-sm text-white/60">Pagamento será integrado em breve.</p>
                <p className="text-xs text-white/40 mt-1">Este é um fluxo simulado — nenhum valor será cobrado. A estrutura já está pronta para receber o gateway sem refatorar o checkout.</p>
              </div>
            </div>
          )}

          <div className="flex justify-between">
            {step > 0 ? (
              <button onClick={() => setStep(step - 1)} className="glass px-6 py-2.5 rounded-full text-sm">Voltar</button>
            ) : <span />}
            {step < 2 ? (
              <button onClick={() => validateStep() && setStep(step + 1)} disabled={!validateStep()}
                className="btn-holo px-6 py-2.5 rounded-full text-sm disabled:opacity-40">Continuar</button>
            ) : (
              <button onClick={placeOrder} disabled={submitting}
                className="btn-holo px-8 py-2.5 rounded-full text-sm disabled:opacity-50">
                {submitting ? "Processando..." : "Confirmar pedido"}
              </button>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="glass rounded-2xl p-6 h-fit space-y-3">
          <h2 className="font-display text-lg">Resumo do pedido</h2>
          {items.map((i) => (
            <div key={i.key} className="flex justify-between text-sm">
              <span className="text-white/60 truncate pr-2">{i.quantity}x {i.name}</span>
              <span>{formatBRL(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="border-t border-white/10 pt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-white/60">Subtotal</span><span>{formatBRL(subtotal)}</span></div>
            {step >= 1 && <div className="flex justify-between"><span className="text-white/60">Frete</span><span>{formatBRL(shippingCost)}</span></div>}
            <div className="flex justify-between pt-2 border-t border-white/10"><span>Total</span><span className="font-display text-lg holo-text">{formatBRL(total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="text-xs text-white/40 font-mono">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
    </div>
  );
}