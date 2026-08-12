import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Truck, ShieldCheck, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { YOKO_LOGO_URL, YOKO_HERO_IMAGE, formatBRL } from "@/lib/yokoConfig";
import { useReveal } from "@/lib/useReveal";
import ProductCard from "@/components/yoko/ProductCard";
import { Image } from "@/components/ui/image";

export default function Home() {
  const [promo, setPromo] = useState(null);
  const [featuredCats, setFeaturedCats] = useState([]);
  const [products, setProducts] = useState([]);
  const [banner, setBanner] = useState(null);
  const { ref, visible } = useReveal();

  useEffect(() => {
    (async () => {
      try {
        const [promoList, cats, prods, banners] = await Promise.all([
          base44.entities.PromoText.list(),
          base44.entities.FeaturedCategory.list(),
          base44.entities.Product.list(),
          base44.entities.Banner.list()
        ]);
        setPromo(promoList.find((p) => p.active) || null);
        setFeaturedCats(cats.sort((a, b) => (a.order || 0) - (b.order || 0)));
        setProducts(prods.filter((p) => p.status !== "inactive").slice(0, 8));
        setBanner(banners.find((b) => b.active) || banners[0] || null);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  return (
    <div>
      {/* Promo bar */}
      {promo && (
        <div className="btn-holo text-center py-2 text-xs font-mono tracking-widest">
          {promo.text}
        </div>
      )}

      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image src={YOKO_HERO_IMAGE} alt="" fittingType="fill" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/40 via-transparent to-[#050505]" />
        </div>
        {/* Orbital rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="orbit-ring w-[320px] h-[320px] md:w-[520px] md:h-[520px] animate-spin-slow" />
          <div className="absolute orbit-ring w-[440px] h-[440px] md:w-[720px] md:h-[720px] animate-spin-slow" style={{ animationDirection: "reverse" }} />
        </div>

        <div className="relative z-10 text-center px-6">
          <div className="flex justify-center mb-8">
            <img src={YOKO_LOGO_URL} alt="YOKO" className="h-40 md:h-64 w-auto object-contain drop-shadow-[0_0_40px_rgba(255,0,255,0.4)]" />
          </div>
          <p className="font-mono text-xs md:text-sm tracking-[0.4em] text-white/60 mb-4">TECH EXPRESS</p>
          <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-balance max-w-3xl mx-auto">
            Beleza <span className="holo-text">holográfica</span> para o ritual do futuro
          </h1>
          <p className="mt-5 text-white/60 max-w-xl mx-auto text-balance">
            Cosméticos e acessórios premium onde a alta tecnologia encontra o autocuidado. Uma experiência etérea, científica e profundamente sua.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/shop" className="btn-holo px-8 py-3.5 rounded-full font-medium flex items-center justify-center gap-2">
              Explorar coleção <ArrowRight size={16} />
            </Link>
            <Link to="/pagina/sobre" className="glass px-8 py-3.5 rounded-full font-medium hover:neon-border transition-all">
              Nossa filosofia
            </Link>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Truck, title: "Envio inteligente", desc: "Logística híbrida nacional e global com prazos transparentes." },
            { icon: ShieldCheck, title: "Pagamento seguro", desc: "Checkout protegido via Mercado Pago (em breve integrado)." },
            { icon: Sparkles, title: "Curadoria premium", desc: "Produtos selecionados entre cosméticos e tecnologia de beleza." }
          ].map((v) => (
            <div key={v.title} className="glass rounded-2xl p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-full neon-border flex items-center justify-center shrink-0">
                <v.icon size={18} className="text-primary" />
              </div>
              <div>
                <h3 className="font-heading font-medium">{v.title}</h3>
                <p className="text-sm text-white/50 mt-1">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured categories */}
      {featuredCats.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-12">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-display text-2xl md:text-3xl">Coleções</h2>
            <Link to="/shop" className="text-sm text-white/60 hover:text-white flex items-center gap-1">Ver tudo <ArrowRight size={14} /></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredCats.map((c) => (
              <Link key={c.id} to={c.link || "/shop"} className="group relative aspect-[3/4] rounded-2xl overflow-hidden glass">
                {c.image && <Image src={c.image} alt={c.name} fittingType="fill" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-0 p-5">
                  <h3 className="font-display text-lg">{c.name}</h3>
                  <span className="text-xs text-white/60 flex items-center gap-1 mt-1">Explorar <ArrowRight size={12} /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured products */}
      <section ref={ref} className="max-w-[1400px] mx-auto px-5 md:px-10 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="font-mono text-xs tracking-widest text-white/40 mb-2">DESTAQUES</p>
            <h2 className="font-display text-2xl md:text-3xl">Selecionados para você</h2>
          </div>
          <Link to="/shop" className="text-sm text-white/60 hover:text-white flex items-center gap-1">Ver tudo <ArrowRight size={14} /></Link>
        </div>
        <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 ${visible ? "is-visible" : ""}`}>
          {products.map((p) => (
            <div key={p.id} className="reveal" style={{ transitionDelay: `${products.indexOf(p) * 60}ms` }}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </section>

      {/* Banner */}
      {banner && (
        <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-12">
          <div className="relative rounded-3xl overflow-hidden glass min-h-[340px] flex items-center">
            {banner.image_desktop && (
              <Image src={banner.image_desktop} alt={banner.title} fittingType="fill" className="absolute inset-0 w-full h-full object-cover opacity-50" />
            )}
            <div className="relative p-8 md:p-16 max-w-xl">
              <h2 className="font-display text-3xl md:text-4xl mb-3">{banner.title}</h2>
              {banner.subtitle && <p className="text-white/60 mb-6">{banner.subtitle}</p>}
              {banner.cta_text && (
                <Link to={banner.cta_link || "/shop"} className="btn-holo px-6 py-3 rounded-full inline-flex items-center gap-2">
                  {banner.cta_text} <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-[1400px] mx-auto px-5 md:px-10 py-20 text-center">
        <div className="halo-bg rounded-3xl p-12 md:p-20 glass">
          <h2 className="font-display text-3xl md:text-5xl text-balance">Entre na <span className="holo-text">órbita YOKO</span></h2>
          <p className="text-white/60 mt-4 max-w-lg mx-auto">Descubra produtos que transformam o autocuidado em um ritual de elegância tecnológica.</p>
          <Link to="/shop" className="mt-8 btn-holo px-8 py-3.5 rounded-full inline-flex items-center gap-2">Começar agora <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}