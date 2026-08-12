import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/lib/cartContext";
import { formatBRL } from "@/lib/yokoConfig";
import { Image } from "@/components/ui/image";
import { Trash2, ArrowRight } from "lucide-react";

export default function Cart() {
  const { items, removeItem, updateQty, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-24 text-center">
        <h1 className="font-display text-3xl mb-3">Seu carrinho está vazio</h1>
        <p className="text-white/50 mb-8">Explore nossa coleção holográfica.</p>
        <Link to="/shop" className="btn-holo px-8 py-3 rounded-full inline-flex items-center gap-2">Ir para o shop <ArrowRight size={16} /></Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-10">
      <h1 className="font-display text-3xl mb-8">Carrinho</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.key} className="flex gap-4 glass rounded-2xl p-4">
              {item.image && <Image src={item.image} alt={item.name} className="w-24 h-24 rounded-xl object-cover" />}
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-medium">{item.name}</h3>
                  <button onClick={() => removeItem(item.key)} className="text-white/40 hover:text-white"><Trash2 size={16} /></button>
                </div>
                {item.variation && <p className="text-sm text-white/40">{item.variation.name}: {item.variation.value}</p>}
                <p className="holo-text font-display mt-1">{formatBRL(item.price)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button onClick={() => updateQty(item.key, item.quantity - 1)} className="w-8 h-8 rounded-full glass">−</button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.key, item.quantity + 1)} className="w-8 h-8 rounded-full glass">+</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="glass rounded-2xl p-6 h-fit sticky top-24 space-y-4">
          <h2 className="font-display text-xl">Resumo</h2>
          <div className="flex justify-between text-sm"><span className="text-white/60">Subtotal</span><span>{formatBRL(subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-white/60">Frete</span><span className="text-white/40">Calculado no checkout</span></div>
          <div className="border-t border-white/10 pt-4 flex justify-between"><span>Total</span><span className="font-display text-xl holo-text">{formatBRL(subtotal)}</span></div>
          <Link to="/checkout" className="block btn-holo text-center py-3 rounded-full font-medium">Finalizar compra</Link>
        </div>
      </div>
    </div>
  );
}