import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import YokoLogo from "./YokoLogo";
import { toast } from "@/components/ui/use-toast";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const subscribe = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // NOTE: SendEmail reaches registered app users only. This is a simulated newsletter capture.
      // Future: integrate with a real email marketing provider (Klaviyo/Mailchimp).
      toast({ title: "Inscrição simulada", description: "Em breve integraremos o marketing de e-mail." });
      setEmail("");
    } catch {
      toast({ title: "Erro ao inscrever", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="relative border-t border-white/10 mt-32">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <YokoLogo showTag />
            <p className="text-sm text-white/50 max-w-xs">
              Beleza + tecnologia + autocuidado. O ritual de autocuidado encontra a elegância tecnológica.
            </p>
          </div>
          <div>
            <h4 className="font-mono text-xs tracking-widest text-white/40 mb-4">NAVEGAÇÃO</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="text-white/70 hover:text-white">Shop</Link></li>
              <li><Link to="/blog" className="text-white/70 hover:text-white">Blog</Link></li>
              <li><Link to="/avaliacoes" className="text-white/70 hover:text-white">Avaliações</Link></li>
              <li><Link to="/pagina/sobre" className="text-white/70 hover:text-white">Sobre</Link></li>
              <li><Link to="/faq" className="text-white/70 hover:text-white">FAQ</Link></li>
              <li><Link to="/pagina/contato" className="text-white/70 hover:text-white">Contato</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-xs tracking-widest text-white/40 mb-4">INSTITUCIONAL</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/politica-de-trocas" className="text-white/70 hover:text-white">Trocas e Devoluções</Link></li>
              <li><Link to="/rastreamento" className="text-white/70 hover:text-white">Rastreamento</Link></li>
              <li><Link to="/pagina/politica-de-privacidade" className="text-white/70 hover:text-white">Política de Privacidade</Link></li>
              <li><Link to="/pagina/termos-de-uso" className="text-white/70 hover:text-white">Termos de Uso</Link></li>
              <li><Link to="/admin" className="text-white/70 hover:text-white">Painel Admin</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-xs tracking-widest text-white/40 mb-4">CONEXÃO</h4>
            <form onSubmit={subscribe} className="flex gap-2">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              <button type="submit" disabled={loading} className="btn-holo px-4 rounded-lg text-sm font-medium disabled:opacity-50">
                OK
              </button>
            </form>
            <div className="flex gap-3 mt-4">
              {["Instagram", "TikTok", "YouTube"].map((s) => (
                <a key={s} href="#" className="text-xs text-white/50 hover:text-white glass px-3 py-1.5 rounded-full">{s}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-xs text-white/40">© {new Date().getFullYear()} YOKO — Tech Express. Todos os direitos reservados.</p>
          <p className="text-xs text-white/30 font-mono">CNPJ 00.000.000/0001-00 • Brasil</p>
        </div>
      </div>
    </footer>
  );
}