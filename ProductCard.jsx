import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "@/lib/cartContext";
import { formatBRL } from "@/lib/yokoConfig";
import SupplierBadge from "./SupplierBadge";
import { Image } from "@/components/ui/image";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const price = product.sale_price ?? product.price;
  const hasSale = product.sale_price && product.sale_price < product.price;

  return (
    <div className="group relative">
      <div className="absolute -inset-2 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"
        style={{ background: "radial-gradient(circle, rgba(255,0,255,0.25), transparent 70%)" }} />
      <div className="relative glass rounded-2xl overflow-hidden neon-glow transition-all duration-500">
        <Link to={`/produto/${product.id}`} className="block relative aspect-[4/5] overflow-hidden">
          {product.images?.[0] && (
            <Image src={product.images[0]} alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          )}
          <div className="absolute top-3 right-3">
            <SupplierBadge origin={product.origin} supplierType={product.supplier_type} />
          </div>
          {product.is_demo && (
            <span className="absolute top-3 left-3 font-mono text-[0.55rem] tracking-widest px-2 py-0.5 rounded bg-black/60 text-white/70 border border-white/10">
              DEMO
            </span>
          )}
          {hasSale && (
            <span className="absolute bottom-3 left-3 font-mono text-[0.6rem] tracking-widest px-2 py-0.5 rounded btn-holo">
              PROMO
            </span>
          )}
        </Link>
        <div className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[0.55rem] tracking-widest text-white/40 uppercase">
              {product.product_type === "cosmetico" ? "Cosmético" : "Acessório"}
            </span>
          </div>
          <Link to={`/produto/${product.id}`}>
            <h3 className="font-heading text-base font-medium line-clamp-2 hover:text-white transition-colors">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-end justify-between pt-1">
            <div>
              {hasSale && (
                <p className="text-xs text-white/40 line-through">{formatBRL(product.price)}</p>
              )}
              <p className="text-lg font-display font-semibold holo-text">{formatBRL(price)}</p>
            </div>
            <button
              onClick={() => addItem(product, 1)}
              className="w-9 h-9 rounded-full glass neon-glow flex items-center justify-center hover:btn-holo transition-all"
              aria-label="Adicionar ao carrinho"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}