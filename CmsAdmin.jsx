import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { Plus, Trash2, X } from "lucide-react";

// CMS manager: Banners, Categorias destaque, Textos promocionais, Páginas institucionais.
export default function CmsAdmin() {
  const [section, setSection] = useState("banners");
  return (
    <div>
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {[
          ["banners", "Banners"],
          ["featured", "Categorias destaque"],
          ["promo", "Textos promocionais"],
          ["pages", "Páginas institucionais"],
          ["avaliacoes", "Avaliações"],
          ["posts", "Blog"],
          ["faq", "FAQ"],
          ["rastreamento", "Rastreamento"]
        ].map(([id, label]) => (
          <button key={id} onClick={() => setSection(id)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${section === id ? "btn-holo" : "glass"}`}>{label}</button>
        ))}
      </div>
      {section === "banners" && <BannersCrud />}
      {section === "featured" && <FeaturedCrud />}
      {section === "promo" && <PromoCrud />}
      {section === "pages" && <PagesCrud />}
      {section === "avaliacoes" && <AvaliacoesCrud />}
      {section === "posts" && <PostsCrud />}
      {section === "faq" && <FaqCrud />}
      {section === "rastreamento" && <RastreamentoCrud />}
    </div>
  );
}

function useCrud(entityName) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    try { setItems(await base44.entities[entityName].list()); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  return { items, loading, load };
}

function BannersCrud() {
  const { items, load } = useCrud("Banner");
  const [form, setForm] = useState({ title: "", subtitle: "", cta_text: "", cta_link: "/shop", image_desktop: "", order: 0, active: true });
  const save = async () => {
    await base44.entities.Banner.create({ ...form, order: Number(form.order) });
    toast({ title: "Banner criado" });
    setForm({ title: "", subtitle: "", cta_text: "", cta_link: "/shop", image_desktop: "", order: 0, active: true });
    load();
  };
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <Inp label="Título" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
        <Inp label="Subtítulo" value={form.subtitle} onChange={(v) => setForm({ ...form, subtitle: v })} />
        <Inp label="CTA texto" value={form.cta_text} onChange={(v) => setForm({ ...form, cta_text: v })} />
        <Inp label="CTA link" value={form.cta_link} onChange={(v) => setForm({ ...form, cta_link: v })} />
        <Inp label="Imagem desktop (URL)" value={form.image_desktop} onChange={(v) => setForm({ ...form, image_desktop: v })} />
        <Inp label="Ordem" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: v })} />
        <button onClick={save} className="btn-holo px-4 py-2 rounded-full text-sm flex items-center gap-1"><Plus size={14} /> Criar banner</button>
      </div>
      {items.map((b) => (
        <div key={b.id} className="glass rounded-xl p-3 flex justify-between items-center">
          <div><p className="text-sm">{b.title}</p><p className="text-xs text-white/40">{b.active ? "Ativo" : "Inativo"}</p></div>
          <button onClick={async () => { await base44.entities.Banner.delete(b.id); load(); }} className="text-red-400"><Trash2 size={14} /></button>
        </div>
      ))}
    </div>
  );
}

function FeaturedCrud() {
  const { items, load } = useCrud("FeaturedCategory");
  const [form, setForm] = useState({ name: "", image: "", link: "/shop", order: 0 });
  const save = async () => {
    await base44.entities.FeaturedCategory.create({ ...form, order: Number(form.order) });
    toast({ title: "Categoria criada" });
    setForm({ name: "", image: "", link: "/shop", order: 0 });
    load();
  };
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <Inp label="Nome" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <Inp label="Link" value={form.link} onChange={(v) => setForm({ ...form, link: v })} />
        <Inp label="Imagem (URL)" value={form.image} onChange={(v) => setForm({ ...form, image: v })} />
        <Inp label="Ordem" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: v })} />
        <button onClick={save} className="btn-holo px-4 py-2 rounded-full text-sm flex items-center gap-1"><Plus size={14} /> Criar</button>
      </div>
      {items.map((c) => (
        <div key={c.id} className="glass rounded-xl p-3 flex justify-between items-center">
          <p className="text-sm">{c.name}</p>
          <button onClick={async () => { await base44.entities.FeaturedCategory.delete(c.id); load(); }} className="text-red-400"><Trash2 size={14} /></button>
        </div>
      ))}
    </div>
  );
}

function PromoCrud() {
  const { items, load } = useCrud("PromoText");
  const [text, setText] = useState("");
  const save = async () => {
    await base44.entities.PromoText.create({ text, active: true });
    toast({ title: "Texto criado" });
    setText("");
    load();
  };
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Texto promocional"
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
        <button onClick={save} className="btn-holo px-4 rounded-lg text-sm">Criar</button>
      </div>
      {items.map((p) => (
        <div key={p.id} className="glass rounded-xl p-3 flex justify-between items-center">
          <div><p className="text-sm">{p.text}</p><p className="text-xs text-white/40">{p.active ? "Ativo" : "Inativo"}</p></div>
          <div className="flex gap-2">
            <button onClick={async () => { await base44.entities.PromoText.update(p.id, { active: !p.active }); load(); }} className="text-xs glass px-2 py-1 rounded-full">{p.active ? "Desativar" : "Ativar"}</button>
            <button onClick={async () => { await base44.entities.PromoText.delete(p.id); load(); }} className="text-red-400"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function PagesCrud() {
  const { items, load } = useCrud("InstitutionalPage");
  const [form, setForm] = useState({ title: "", slug: "", content: "", active: true });
  const [editing, setEditing] = useState(null);
  const save = async () => {
    if (editing) {
      await base44.entities.InstitutionalPage.update(editing, form);
      toast({ title: "Página atualizada" });
    } else {
      await base44.entities.InstitutionalPage.create(form);
      toast({ title: "Página criada" });
    }
    setForm({ title: "", slug: "", content: "", active: true });
    setEditing(null);
    load();
  };
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4 space-y-3">
        <h3 className="font-display">{editing ? "Editar página" : "Nova página"}</h3>
        <Inp label="Título" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
        <Inp label="Slug (ex: sobre, faq)" value={form.slug} onChange={(v) => setForm({ ...form, slug: v })} />
        <div>
          <label className="text-xs text-white/40 font-mono">Conteúdo (Markdown)</label>
          <textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono" />
        </div>
        <div className="flex gap-2">
          <button onClick={save} className="btn-holo px-4 py-2 rounded-full text-sm">Salvar</button>
          {editing && <button onClick={() => { setEditing(null); setForm({ title: "", slug: "", content: "", active: true }); }} className="glass px-4 py-2 rounded-full text-sm">Cancelar</button>}
        </div>
      </div>
      {items.map((p) => (
        <div key={p.id} className="glass rounded-xl p-3 flex justify-between items-center">
          <div><p className="text-sm">{p.title}</p><p className="text-xs text-white/40 font-mono">/pagina/{p.slug}</p></div>
          <div className="flex gap-2">
            <button onClick={() => { setEditing(p.id); setForm({ title: p.title, slug: p.slug, content: p.content, active: p.active }); }} className="text-xs glass px-2 py-1 rounded-full">Editar</button>
            <button onClick={async () => { await base44.entities.InstitutionalPage.delete(p.id); load(); }} className="text-red-400"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Inp({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="text-xs text-white/40 font-mono">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
    </div>
  );
}

function Sel({ label, value, onChange, options }) {
  return (
    <div>
      <label className="text-xs text-white/40 font-mono">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}

function AvaliacoesCrud() {
  const { items, load } = useCrud("Avaliacao");
  const [form, setForm] = useState({ name: "", product: "", stars: 5, text: "", photo: "", date: new Date().toISOString().slice(0, 10), is_demo: true });
  const save = async () => {
    await base44.entities.Avaliacao.create({ ...form, stars: Number(form.stars) });
    toast({ title: "Avaliação criada" });
    setForm({ name: "", product: "", stars: 5, text: "", photo: "", date: new Date().toISOString().slice(0, 10), is_demo: true });
    load();
  };
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <Inp label="Nome" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <Inp label="Produto" value={form.product} onChange={(v) => setForm({ ...form, product: v })} />
        <Inp label="Foto (URL)" value={form.photo} onChange={(v) => setForm({ ...form, photo: v })} />
        <Inp label="Estrelas" type="number" value={form.stars} onChange={(v) => setForm({ ...form, stars: v })} />
        <Inp label="Data" type="date" value={form.date} onChange={(v) => setForm({ ...form, date: v })} />
        <div className="md:col-span-2">
          <label className="text-xs text-white/40 font-mono">Depoimento</label>
          <textarea rows={2} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_demo} onChange={(e) => setForm({ ...form, is_demo: e.target.checked })} /> Demo</label>
        <button onClick={save} className="btn-holo px-4 py-2 rounded-full text-sm self-start">Criar avaliação</button>
      </div>
      {items.map((r) => (
        <div key={r.id} className="glass rounded-xl p-3 flex justify-between items-center">
          <div><p className="text-sm">{r.name} • {r.product || "—"} • {"⭐".repeat(r.stars || 0)}</p><p className="text-xs text-white/40 truncate">{r.text}</p></div>
          <button onClick={async () => { await base44.entities.Avaliacao.delete(r.id); load(); }} className="text-red-400"><Trash2 size={14} /></button>
        </div>
      ))}
    </div>
  );
}

function PostsCrud() {
  const { items, load } = useCrud("Post");
  const [form, setForm] = useState({ title: "", slug: "", featured_image: "", excerpt: "", content: "", category: "Beleza", tags: "", author: "YOKO", published_date: new Date().toISOString().slice(0, 10), active: true });
  const [editing, setEditing] = useState(null);
  const save = async () => {
    const payload = { ...form, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) };
    if (editing) { await base44.entities.Post.update(editing, payload); toast({ title: "Artigo atualizado" }); }
    else { await base44.entities.Post.create(payload); toast({ title: "Artigo criado" }); }
    setForm({ title: "", slug: "", featured_image: "", excerpt: "", content: "", category: "Beleza", tags: "", author: "YOKO", published_date: new Date().toISOString().slice(0, 10), active: true });
    setEditing(null); load();
  };
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4 space-y-3">
        <h3 className="font-display">{editing ? "Editar artigo" : "Novo artigo"}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Inp label="Título" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
          <Inp label="Slug" value={form.slug} onChange={(v) => setForm({ ...form, slug: v })} />
          <Inp label="Categoria" value={form.category} onChange={(v) => setForm({ ...form, category: v })} />
          <Inp label="Autor" value={form.author} onChange={(v) => setForm({ ...form, author: v })} />
          <Inp label="Imagem destacada (URL)" value={form.featured_image} onChange={(v) => setForm({ ...form, featured_image: v })} />
          <Inp label="Data publicação" type="date" value={form.published_date} onChange={(v) => setForm({ ...form, published_date: v })} />
          <Inp label="Tags (vírgulas)" value={form.tags} onChange={(v) => setForm({ ...form, tags: v })} />
        </div>
        <Inp label="Resumo" value={form.excerpt} onChange={(v) => setForm({ ...form, excerpt: v })} />
        <div>
          <label className="text-xs text-white/40 font-mono">Conteúdo (Markdown)</label>
          <textarea rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm font-mono" />
        </div>
        <div className="flex gap-2">
          <button onClick={save} className="btn-holo px-4 py-2 rounded-full text-sm">Salvar</button>
          {editing && <button onClick={() => { setEditing(null); setForm({ title: "", slug: "", featured_image: "", excerpt: "", content: "", category: "Beleza", tags: "", author: "YOKO", published_date: new Date().toISOString().slice(0, 10), active: true }); }} className="glass px-4 py-2 rounded-full text-sm">Cancelar</button>}
        </div>
      </div>
      {items.map((p) => (
        <div key={p.id} className="glass rounded-xl p-3 flex justify-between items-center">
          <div><p className="text-sm">{p.title} <span className="text-xs text-white/30">/blog/{p.slug}</span></p><p className="text-xs text-white/40">{p.category} • {p.author}</p></div>
          <div className="flex gap-2">
            <button onClick={() => { setEditing(p.id); setForm({ title: p.title, slug: p.slug, featured_image: p.featured_image || "", excerpt: p.excerpt || "", content: p.content || "", category: p.category || "Beleza", tags: (p.tags || []).join(", "), author: p.author || "YOKO", published_date: (p.published_date || "").slice(0, 10), active: p.active }); }} className="text-xs glass px-2 py-1 rounded-full">Editar</button>
            <button onClick={async () => { await base44.entities.Post.delete(p.id); load(); }} className="text-red-400"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function FaqCrud() {
  const { items, load } = useCrud("FAQ");
  const [form, setForm] = useState({ question: "", answer: "", category: "Pedidos", order: 0, active: true });
  const save = async () => {
    await base44.entities.FAQ.create({ ...form, order: Number(form.order) });
    toast({ title: "Pergunta criada" });
    setForm({ question: "", answer: "", category: "Pedidos", order: 0, active: true });
    load();
  };
  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <Inp label="Pergunta" value={form.question} onChange={(v) => setForm({ ...form, question: v })} />
        <Sel label="Categoria" value={form.category} onChange={(v) => setForm({ ...form, category: v })} options={[["Pedidos","Pedidos"],["Pagamento","Pagamento"],["Envio","Envio"],["Produtos","Produtos"],["Trocas","Trocas"],["Geral","Geral"]]} />
        <Inp label="Ordem" type="number" value={form.order} onChange={(v) => setForm({ ...form, order: v })} />
        <div className="md:col-span-2">
          <label className="text-xs text-white/40 font-mono">Resposta</label>
          <textarea rows={3} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
        </div>
        <button onClick={save} className="btn-holo px-4 py-2 rounded-full text-sm self-start">Criar pergunta</button>
      </div>
      {items.map((f) => (
        <div key={f.id} className="glass rounded-xl p-3 flex justify-between items-center">
          <div><p className="text-sm">{f.question}</p><p className="text-xs text-white/40">{f.category}</p></div>
          <div className="flex gap-2 items-center">
            <span className="text-xs glass px-2 py-0.5 rounded-full">{f.active ? "Ativo" : "Inativo"}</span>
            <button onClick={async () => { await base44.entities.FAQ.update(f.id, { active: !f.active }); load(); }} className="text-xs glass px-2 py-1 rounded-full">{f.active ? "Desativar" : "Ativar"}</button>
            <button onClick={async () => { await base44.entities.FAQ.delete(f.id); load(); }} className="text-red-400"><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function RastreamentoCrud() {
  const [record, setRecord] = useState(null);
  const [form, setForm] = useState({ intro_text: "", instructions: "" });
  useEffect(() => {
    (async () => {
      try {
        const list = await base44.entities.TextoRastreamento.list();
        if (list[0]) { setRecord(list[0]); setForm({ intro_text: list[0].intro_text || "", instructions: list[0].instructions || "" }); }
      } catch (e) { console.error(e); }
    })();
  }, []);
  const save = async () => {
    if (record) { await base44.entities.TextoRastreamento.update(record.id, form); toast({ title: "Texto atualizado" }); }
    else { const r = await base44.entities.TextoRastreamento.create(form); setRecord(r); toast({ title: "Texto criado" }); }
  };
  return (
    <div className="glass rounded-2xl p-4 space-y-3 max-w-xl">
      <h3 className="font-display">Textos da página de Rastreamento</h3>
      <div>
        <label className="text-xs text-white/40 font-mono">Texto introdutório</label>
        <textarea rows={2} value={form.intro_text} onChange={(e) => setForm({ ...form, intro_text: e.target.value })}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="text-xs text-white/40 font-mono">Instruções</label>
        <textarea rows={2} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
      </div>
      <button onClick={save} className="btn-holo px-4 py-2 rounded-full text-sm">Salvar</button>
    </div>
  );
}