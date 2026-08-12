import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { formatBRL } from "@/lib/yokoConfig";
import { toast } from "@/components/ui/use-toast";
import { Plus, Pencil, Trash2, X } from "lucide-react";

const EMPTY = {
  name: "", short_description: "", description: "", price: "", sale_price: "", cost: "",
  sku: "", internal_code: "", category: "", subcategory: "", tags: "", brand: "YOKO",
  images: "", video_url: "", variations: "[]", stock: 0, min_stock: 0, status: "active",
  featured: false, is_new: false, on_sale: false, origin: "nacional", product_type: "cosmetico",
  supplier_id: "", supplier_type: "Nacional", supplier_product_id: "", supplier_sku: "",
  supplier_variant_id: "", delivery_days: 7, external_order_id: "", is_demo: true
};

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const load = async () => {
    setLoading(true);
    try {
      const list = await base44.entities.Product.list();
      setProducts(list);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(EMPTY); setEditing("new"); };
  const openEdit = (p) => {
    setForm({
      ...EMPTY,
      ...p,
      tags: (p.tags || []).join(", "),
      images: (p.images || []).join(", "),
      variations: JSON.stringify(p.variations || [], null, 2)
    });
    setEditing(p.id);
  };

  const save = async () => {
    try {
      const payload = {
        ...form,
        price: Number(form.price) || 0,
        sale_price: form.sale_price ? Number(form.sale_price) : null,
        cost: form.cost ? Number(form.cost) : null,
        stock: Number(form.stock) || 0,
        min_stock: Number(form.min_stock) || 0,
        delivery_days: Number(form.delivery_days) || 0,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        images: form.images.split(",").map((t) => t.trim()).filter(Boolean),
        variations: JSON.parse(form.variations || "[]")
      };
      if (editing === "new") {
        await base44.entities.Product.create(payload);
        toast({ title: "Produto criado" });
      } else {
        await base44.entities.Product.update(editing, payload);
        toast({ title: "Produto atualizado" });
      }
      setEditing(null);
      load();
    } catch (e) {
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" });
    }
  };

  const remove = async (p) => {
    if (!confirm(`Excluir ${p.name}?`)) return;
    await base44.entities.Product.delete(p.id);
    toast({ title: "Produto excluído" });
    load();
  };

  if (editing) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="flex justify-between mb-4">
          <h2 className="font-display text-xl">{editing === "new" ? "Novo produto" : "Editar produto"}</h2>
          <button onClick={() => setEditing(null)} className="w-8 h-8 rounded-full glass flex items-center justify-center"><X size={16} /></button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Nome" value={form.name} onChange={(v) => set("name", v)} />
          <Input label="SKU" value={form.sku} onChange={(v) => set("sku", v)} />
          <Input label="Preço" type="number" value={form.price} onChange={(v) => set("price", v)} />
          <Input label="Preço promocional" type="number" value={form.sale_price} onChange={(v) => set("sale_price", v)} />
          <Input label="Custo (interno)" type="number" value={form.cost} onChange={(v) => set("cost", v)} />
          <Input label="Estoque" type="number" value={form.stock} onChange={(v) => set("stock", v)} />
          <Select label="Tipo" value={form.product_type} onChange={(v) => set("product_type", v)} options={[["cosmetico", "Cosmético"], ["acessorio", "Acessório"]]} />
          <Select label="Origem" value={form.origin} onChange={(v) => set("origin", v)} options={[["nacional", "Nacional"], ["importado", "Importado"]]} />
          <Select label="Fornecedor" value={form.supplier_type} onChange={(v) => set("supplier_type", v)} options={[["Nacional", "Nacional"], ["CJ", "CJ Dropshipping"]]} />
          <Input label="Prazo entrega (dias)" type="number" value={form.delivery_days} onChange={(v) => set("delivery_days", v)} />
          <Input label="SKU no fornecedor" value={form.supplier_sku} onChange={(v) => set("supplier_sku", v)} />
          <Input label="Cód. produto fornecedor" value={form.supplier_product_id} onChange={(v) => set("supplier_product_id", v)} />
          <Input label="Categoria" value={form.category} onChange={(v) => set("category", v)} />
          <Input label="Tags (vírgulas)" value={form.tags} onChange={(v) => set("tags", v)} />
          <Input label="Imagens (URLs, vírgulas)" value={form.images} onChange={(v) => set("images", v)} full />
          <Input label="Descrição curta" value={form.short_description} onChange={(v) => set("short_description", v)} full />
          <div className="md:col-span-2">
            <label className="text-xs text-white/40 font-mono">Descrição</label>
            <textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-white/40 font-mono">Variações (JSON)</label>
            <textarea rows={4} value={form.variations} onChange={(e) => set("variations", e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-primary" />
          </div>
          <div className="md:col-span-2 flex flex-wrap gap-4">
            {["featured", "is_new", "on_sale", "is_demo"].map((k) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form[k]} onChange={(e) => set(k, e.target.checked)} />
                {k === "featured" ? "Destaque" : k === "is_new" ? "Lançamento" : k === "on_sale" ? "Promoção" : "DEMO"}
              </label>
            ))}
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={save} className="btn-holo px-6 py-2.5 rounded-full text-sm">Salvar</button>
          <button onClick={() => setEditing(null)} className="glass px-6 py-2.5 rounded-full text-sm">Cancelar</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between mb-4">
        <h2 className="font-display text-xl">Produtos ({products.length})</h2>
        <button onClick={openNew} className="btn-holo px-4 py-2 rounded-full text-sm flex items-center gap-2"><Plus size={14} /> Novo</button>
      </div>
      {loading ? <div className="h-40 glass rounded-2xl animate-pulse" /> : (
        <div className="glass rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-white/40 font-mono text-xs">
              <tr className="border-b border-white/10">
                <th className="text-left p-3">Nome</th>
                <th className="text-left p-3">Preço</th>
                <th className="text-left p-3">Margem</th>
                <th className="text-left p-3">Origem</th>
                <th className="text-left p-3">Fornecedor</th>
                <th className="text-left p-3">SKU ext</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-3">{p.name} {p.is_demo && <span className="text-xs text-white/30">(DEMO)</span>}</td>
                  <td className="p-3">{formatBRL(p.sale_price ?? p.price)}</td>
                  <td className="p-3">{p.cost ? `${Math.round(((p.price - p.cost) / p.price) * 100)}%` : "—"}</td>
                  <td className="p-3 capitalize">{p.origin}</td>
                  <td className="p-3">{p.supplier_type}</td>
                  <td className="p-3 font-mono text-xs">{p.supplier_sku || "—"}</td>
                  <td className="p-3 flex gap-2 justify-end">
                    <button onClick={() => openEdit(p)} className="w-7 h-7 rounded glass flex items-center justify-center"><Pencil size={12} /></button>
                    <button onClick={() => remove(p)} className="w-7 h-7 rounded glass flex items-center justify-center text-red-400"><Trash2 size={12} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, type = "text", full }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="text-xs text-white/40 font-mono">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
    </div>
  );
}
function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="text-xs text-white/40 font-mono">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none">
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}