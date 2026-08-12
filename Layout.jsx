import React from "react";
import { Outlet } from "react-router-dom";
import HoloBackground from "@/components/yoko/HoloBackground";
import Navbar from "@/components/yoko/Navbar";
import Footer from "@/components/yoko/Footer";
import CartDrawer from "@/components/yoko/CartDrawer";

export default function Layout() {
  return (
    <div className="relative min-h-screen">
      <HoloBackground />
      <Navbar />
      <main className="pt-16">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}