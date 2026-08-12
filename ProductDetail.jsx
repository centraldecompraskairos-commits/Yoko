import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useCart } from "@/lib/cartContext";
import { formatBRL } from "@/lib/yokoConfig";
import SupplierBadge from "@/components/yoko/SupplierBadge";
import ProductCard from "@/components/yoko/ProductCard";
import { Image } from "@/components/ui/image";
import { Truck, ShieldCheck, Package, ArrowLeft } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedVar, setSelectedVar] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const { addItem, setDrawerOpen } = useCart();

  useEffect(() => {
    (async () => {
      try {
        const p = await base44.entities.Product.get(id);
        setProduct(p);
        if (p.variations?.length) setSelectedVar(p.variations[0]);
        const all = await base44.entities.Product.list();
        setRelated(all.filter((x) => x.id !== id && x.status !== "inactive" && x.category === p.category).slice(0, 4));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [id]);

  if (loading) return <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-20"><div className="h-96 rounded-2xl glass animate-pulse" /></div>;
  if (!product) return <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-20 text-center text-white/50">Produto não encontrado.</div>;

  const price = selectedVar?.price ?? product.sale_price ?? product.price;
  const hasSale = product.sale_price && product.sale_price < product.price && !selectedVar;

  const handleAdd = () => {
    addItem(product, qty, selectedVar);
    setDrawerOpen(true);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-10">
      <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white mb-6">
        <ArrowLeft size={14} /> Voltar ao shop
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
        {/* Gallery */}
        <div className="md:sticky md:top-24 md:self-start space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden glass">
            {product.images?.[activeImg] && (
              <Image src={product.images[activeImg]} alt={product.name} fittingType="fill" className="w-full h-full object-cover" />
            )}
            <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
              <SupplierBadge origin={product.origin} supplierType={product.supplier_type} />
              {product.is_demo && <span className="font-mono text-[0.55rem] tracking-widest px-2 py-0.5 rounded bg-black/60 text-white/70 border border-white/10">DEMO</span>}
            </div>
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${activeImg === i ? "border-primary" : "border-transparent"}`}>
                  <Image src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <p className="font-mono text-xs tracking-widest text-white/40 uppercase mb-2">
              {product.product_type === "cosmetico" ? "Cosmético" : "Acessório"} • {product.brand || "YOKO"}
            </p>
            <h1 className="font-display text-3xl md:text-4xl">{product.name}</h1>
            {product.short_description && <p className="text-white/60 mt-3">{product.short_description}</p>}
          </div>

          <div className="flex items-end gap-3">
            {hasSale && <span className="text-lg text-white/40 line-through">{formatBRL(product.price)}</span>}
            <span className="font-display text-3xl holo-text">{formatBRL(price)}</span>
          </div>

          {/* Variations */}
          {product.variations?.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-mono text-xs tracking-widest text-white/40">{product.variations[0].name}</h4>
              <div className="flex flex-wrap gap-2">
                {product.variations.map((v, i) => (
                  <button key={i} onClick={() => setSelectedVar(v)}
                    className={`px-4 py-2 rounded-full text-sm border transition-all ${selectedVar === v ? "btn-holo border-transparent" : "glass border-white/10 hover:border-primary"}`}>
                    {v.value}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add */}
          <div className="flex items-center gap-3">
            <div className="flex items-center glass rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 rounded-full">−</button>
              <span className="w-10 text-center">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-10 h-10 rounded-full">+</button>
            </div>
            <button onClick={handleAdd} className="flex-1 btn-holo py-3 rounded-full font-medium">Adicionar ao carrinho</button>
          </div>

          {/* Technical specs — public-safe (no cost/supplier internal data) */}
          <div className="glass rounded-2xl p-5 space-y-3">
            <h4 className="font-mono text-xs tracking-widest text-white/40">ESPECIFICAÇÕES TÉCNICAS</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2"><Package size={14} className="text-primary" /> Origem: <span className="text-white/80">{product.origin === "nacional" ? "Nacional" : "Importado"}</span></div>
              <div className="flex items-center gap-2"><Truck size={14} className="text-primary" /> Prazo: <span className="text-white/80">{product.delivery_days || "—"} dias úteis</span></div>
              <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-primary" /> SKU: <span className="text-white/80 font-mono text-xs">{product.sku || "—"}</span></div>
              <div className="flex items-center gap-2"><Package size={14} className="text-primary" /> Estoque: <span className="text-white/80">{product.stock > 0 ? "Disponível" : "Esgotado"}</span></div>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="prose prose-invert max-w-none">
              <h4 className="font-mono text-xs tracking-widest text-white/40 mb-2">DESCRIÇÃO</h4>
              <p className="text-white/70 whitespace-pre-line">{product.description}</p>
            </div>
          )}

          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((t) => <span key={t} className="text-xs glass px-3 py-1 rounded-full text-white/50">#{t}</span>)}
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl mb-6">Você também pode gostar</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}