import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, User, Menu, X } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { YOKO_NAV } from "@/lib/yokoConfig";
import YokoLogo from "./YokoLogo";

export default function Navbar() {
  const { count, setDrawerOpen } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? "glass-strong" : "bg-transparent"}`}>
      <nav className="max-w-[1400px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <YokoLogo />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {YOKO_NAV.map((item) => (
            <Link key={item.to} to={item.to}
              className="text-sm text-white/70 hover:text-white transition-colors relative group">
              {item.label}
              <span className="absolute -bottom-1 left-0 w-0 h-px holo-gradient group-hover:w-full transition-all duration-300" />
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/conta")} className="w-9 h-9 rounded-full glass flex items-center justify-center hover:neon-border transition-all" aria-label="Conta">
            <User size={16} />
          </button>
          <button onClick={() => setDrawerOpen(true)} className="relative w-9 h-9 rounded-full glass flex items-center justify-center hover:neon-border transition-all" aria-label="Carrinho">
            <ShoppingBag size={16} />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full btn-holo text-[0.6rem] font-bold flex items-center justify-center">{count}</span>
            )}
          </button>
          <button onClick={() => setOpen(!open)} className="md:hidden w-9 h-9 rounded-full glass flex items-center justify-center" aria-label="Menu">
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden glass-strong border-t border-white/10">
          <div className="px-5 py-4 flex flex-col gap-3">
            {YOKO_NAV.map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="text-sm text-white/80 py-2">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}