import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { formatBRL } from "@/lib/yokoConfig";

export default function Account() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const all = await base44.entities.Order.list();
        setOrders(all.filter((o) => o.created_by_id === me.id || o.customer_email === me.email).sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="max-w-3xl mx-auto px-5 py-20"><div className="h-64 rounded-2xl glass animate-pulse" /></div>;

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-5 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">Área do cliente</h1>
        <p className="text-white/50 mb-8">Entre ou crie sua conta para acompanhar seus pedidos.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/login" className="btn-holo px-6 py-2.5 rounded-full">Entrar</Link>
          <Link to="/register" className="glass px-6 py-2.5 rounded-full">Criar conta</Link>
        </div>
      </div>
    );
  }

  const newOrder = params.get("order");

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-12">
      <p className="font-mono text-xs tracking-widest text-white/40 mb-2">ÁREA DO CLIENTE</p>
      <h1 className="font-display text-3xl mb-2">Olá, {user.full_name || user.email}</h1>
      {newOrder && (
        <div className="mt-4 glass rounded-xl p-4 border border-primary/30">
          <p className="text-sm">Pedido <span className="holo-text font-mono">{newOrder}</span> criado com sucesso!</p>
          <p className="text-xs text-white/50 mt-1">Pagamento será integrado em breve. Você acompanhará o status aqui.</p>
        </div>
      )}

      <h2 className="font-display text-xl mt-10 mb-4">Meus pedidos</h2>
      {orders.length === 0 ? (
        <p className="text-white/40 text-sm">Nenhum pedido ainda. <Link to="/shop" className="text-primary underline">Explorar produtos</Link></p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="glass rounded-xl p-4 flex justify-between items-center">
              <div>
                <p className="font-mono text-sm">{o.order_number}</p>
                <p className="text-xs text-white/40">{new Date(o.created_date).toLocaleDateString("pt-BR")}</p>
                <span className="inline-block mt-1 text-xs glass px-2 py-0.5 rounded-full capitalize">{o.status}</span>
              </div>
              <div className="text-right">
                <p className="font-display holo-text">{formatBRL(o.total)}</p>
                <p className="text-xs text-white/40">{o.items?.length || 0} item(ns)</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <button onClick={() => base44.auth.logout("/")} className="mt-10 text-sm text-white/50 hover:text-white underline">Sair</button>
    </div>
  );
}