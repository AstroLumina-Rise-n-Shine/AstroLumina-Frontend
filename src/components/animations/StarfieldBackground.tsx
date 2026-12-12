import React from "react";

export const StarfieldBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Night sky base & background gradient */}
      <div className="absolute inset-0 bg-[#070614]" />
      
      {/* Subtle floating nebula orbs */}
      <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.12)_0%,transparent_70%)] blur-[120px] animate-drift" />
      <div className="absolute top-[40%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.07)_0%,transparent_70%)] blur-[140px] animate-drift" style={{ animationDelay: "-8s" }} />
      <div className="absolute bottom-[10%] left-[10%] w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.06)_0%,transparent_70%)] blur-[160px] animate-drift" style={{ animationDelay: "-16s" }} />

      {/* Starlight particle grid overlay */}
      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:48px_48px]" />
    </div>
  );
};

export default StarfieldBackground;
