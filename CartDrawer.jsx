import React from "react";
import { Link } from "react-router-dom";
import { X, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { formatBRL } from "@/lib/yokoConfig";
import { Image } from "@/components/ui/image";

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, removeItem, updateQty, subtotal } = useCart();

  return (
    <>
      <div className={`fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setDrawerOpen(false)} />
      <aside className={`fixed top-0 right-0 z-[70] h-full w-full max-w-md glass-strong border-l border-white/10 transition-transform duration-400 ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="font-display text-lg">Seu carrinho</h2>
          <button onClick={() => setDrawerOpen(false)} className="w-8 h-8 rounded-full glass flex items-center justify-center"><X size={16} /></button>
        </div>

        <div className="overflow-y-auto h-[calc(100%-220px)] p-5 space-y-4">
          {items.length === 0 && (
            <div className="text-center py-16 text-white/40">
              <p className="text-sm">Seu carrinho está vazio.</p>
              <Link to="/shop" onClick={() => setDrawerOpen(false)} className="mt-4 inline-block btn-holo px-5 py-2 rounded-full text-sm">
                Explorar produtos
              </Link>
            </div>
          )}
          {items.map((item) => (
            <div key={item.key} className="flex gap-3 glass rounded-xl p-3">
              {item.image && <Image src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover" />}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium truncate">{item.name}</h4>
                {item.variation && <p className="text-xs text-white/40">{item.variation.name}: {item.variation.value}</p>}
                <p className="text-sm holo-text font-display">{formatBRL(item.price)}</p>
                <div className="flex items-center gap-2 mt-1">
                  <button onClick={() => updateQty(item.key, item.quantity - 1)} className="w-6 h-6 rounded glass text-xs">−</button>
                  <span className="text-sm w-6 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.key, item.quantity + 1)} className="w-6 h-6 rounded glass text-xs">+</button>
                  <button onClick={() => removeItem(item.key)} className="ml-auto text-white/40 hover:text-white"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="absolute bottom-0 inset-x-0 p-5 border-t border-white/10 glass-strong space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-white/60">Subtotal</span>
              <span className="font-display text-lg holo-text">{formatBRL(subtotal)}</span>
            </div>
            <p className="text-xs text-white/40">Frete calculado no checkout.</p>
            <Link to="/checkout" onClick={() => setDrawerOpen(false)} className="block btn-holo text-center py-3 rounded-full font-medium">
              Finalizar compra
            </Link>
            <Link to="/carrinho" onClick={() => setDrawerOpen(false)} className="block text-center text-sm text-white/60 hover:text-white">
              Ver carrinho completo
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}