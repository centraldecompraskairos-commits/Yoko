import React from "react";

// Ambient holographic background: drifting halos + orbital rings.
// Purely decorative, fixed behind all content.
export default function HoloBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#050505] pointer-events-none">
      <div className="absolute -top-40 -left-40 w-[60vw] h-[60vw] rounded-full blur-3xl opacity-30 animate-drift"
        style={{ background: "radial-gradient(circle, rgba(255,0,255,0.5), transparent 60%)" }} />
      <div className="absolute top-1/3 -right-40 w-[55vw] h-[55vw] rounded-full blur-3xl opacity-25 animate-drift"
        style={{ background: "radial-gradient(circle, rgba(0,240,255,0.45), transparent 60%)", animationDelay: "4s" }} />
      <div className="absolute bottom-0 left-1/4 w-[50vw] h-[50vw] rounded-full blur-3xl opacity-20 animate-drift"
        style={{ background: "radial-gradient(circle, rgba(138,43,226,0.5), transparent 60%)", animationDelay: "8s" }} />
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)", backgroundSize: "3px 3px" }} />
    </div>
  );
}