import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Package, ShoppingCart, FileText, Truck, Settings, LayoutDashboard, ArrowLeft } from "lucide-react";
import ProductsAdmin from "./ProductsAdmin";
import OrdersAdmin from "./OrdersAdmin";
import CmsAdmin from "./CmsAdmin";
import SuppliersAdmin from "./SuppliersAdmin";
import SettingsAdmin from "./SettingsAdmin";

const TABS = [
  { id: "dashboard", label: "Visão geral", icon: LayoutDashboard },
  { id: "products", label: "Produtos", icon: Package },
  { id: "orders", label: "Pedidos", icon: ShoppingCart },
  { id: "cms", label: "CMS", icon: FileText },
  { id: "suppliers", label: "Fornecedores", icon: Truck },
  { id: "settings", label: "Configurações", icon: Settings }
];

export default function Admin() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [stats, setStats] = useState({ products: 0, orders: 0, pending: 0 });

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        if (me.role === "admin") {
          const [products, orders] = await Promise.all([
            base44.entities.Product.list(),
            base44.entities.Order.list()
          ]);
          setStats({
            products: products.length,
            orders: orders.length,
            pending: orders.filter((o) => o.status === "pendente" || o.status === "pago").length
          });
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="max-w-5xl mx-auto px-5 py-20"><div className="h-64 rounded-2xl glass animate-pulse" /></div>;

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-2xl mb-3">Acesso restrito</h1>
        <p className="text-white/50 mb-6">Faça login como administrador.</p>
        <Link to="/login" className="btn-holo px-6 py-2.5 rounded-full">Entrar</Link>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-2xl mb-3">Acesso negado</h1>
        <p className="text-white/50 mb-6">Sua conta não tem permissão de administrador.</p>
        <Link to="/" className="glass px-6 py-2.5 rounded-full">Voltar à loja</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="font-mono text-xs tracking-widest text-white/40">PAINEL ADMINISTRATIVO</p>
          <h1 className="font-display text-2xl">Mission Control</h1>
        </div>
        <Link to="/" className="text-sm text-white/50 hover:text-white flex items-center gap-1"><ArrowLeft size={14} /> Loja</Link>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <nav className="md:w-56 shrink-0 flex md:flex-col gap-2 overflow-x-auto md:overflow-visible">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm whitespace-nowrap transition-all ${tab === t.id ? "btn-holo" : "glass hover:bg-white/10"}`}>
              <t.icon size={16} /> {t.label}
            </button>
          ))}
        </nav>

        <div className="flex-1 min-w-0">
          {tab === "dashboard" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <StatCard label="Produtos" value={stats.products} />
              <StatCard label="Pedidos" value={stats.orders} />
              <StatCard label="Pendentes" value={stats.pending} />
              <div className="md:col-span-3 glass rounded-2xl p-6">
                <h3 className="font-display text-lg mb-3">Próximas integrações</h3>
                <ul className="text-sm text-white/60 space-y-2">
                  <li>1. Mercado Pago — substituir simulação de pagamento</li>
                  <li>2. CJ Dropshipping — webhook de pedido pago + API de fulfillment</li>
                  <li>3. Sincronização de estoque com CJ (cron job)</li>
                  <li>4. Rastreamento automático</li>
                  <li>5. E-mail marketing, analytics, pixels</li>
                </ul>
              </div>
            </div>
          )}
          {tab === "products" && <ProductsAdmin />}
          {tab === "orders" && <OrdersAdmin />}
          {tab === "cms" && <CmsAdmin />}
          {tab === "suppliers" && <SuppliersAdmin />}
          {tab === "settings" && <SettingsAdmin />}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="glass rounded-2xl p-6">
      <p className="font-mono text-xs tracking-widest text-white/40">{label.toUpperCase()}</p>
      <p className="font-display text-3xl mt-2 holo-text">{value}</p>
    </div>
  );
}