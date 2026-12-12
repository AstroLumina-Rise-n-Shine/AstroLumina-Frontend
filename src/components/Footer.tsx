import React from "react";
import { Link } from "react-router-dom";
import { R2_BASE_URL } from "@/config";

const R2_LOGO_URL = R2_BASE_URL + "/logo";

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-[rgba(212,175,55,0.14)] bg-[#070614] pb-12 pt-16">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-px hairline-fade" />
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-48 bg-champagne-500/5 blur-[100px] rounded-full" />
      </div>

      <div className="container relative mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <Link to="/" className="inline-block mb-6 group">
              <img
                src={`${R2_LOGO_URL}/Banner.png`}
                alt="AstroLumina"
                className="h-12 w-auto transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
            <p className="text-[#dfd9ff]/70 max-w-md text-balance leading-relaxed">
              Explorăm lumina stelelor pentru a aduce claritate în parcursul tău personal. 
              Fiecare astrogramă este o hartă unică a potențialului tău infinit.
            </p>
          </div>

          <div>
            <h4 className="font-display text-lg text-white mb-6 tracking-elegant">Navigație</h4>
            <ul className="space-y-4">
              <li><Link to="/servicii" className="text-[#dfd9ff]/60 hover:text-white transition-colors duration-300">Servicii</Link></li>
              <li><Link to="/produse" className="text-[#dfd9ff]/60 hover:text-white transition-colors duration-300">Produse</Link></li>
              <li><Link to="/evenimente" className="text-[#dfd9ff]/60 hover:text-white transition-colors duration-300">Evenimente</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg text-white mb-6 tracking-elegant">Legal & Social</h4>
            <ul className="space-y-4">
              <li><Link to="/contact" className="text-[#dfd9ff]/60 hover:text-white transition-colors duration-300">Contact</Link></li>
              <li><Link to="/despre-mine" className="text-[#dfd9ff]/60 hover:text-white transition-colors duration-300">Despre mine</Link></li>
              <li className="text-[#dfd9ff]/40 text-sm mt-4">© {currentYear} AstroLumina</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 gap-6">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#dfd9ff]/30">
            <span>București</span>
            <span className="w-1 h-1 rounded-full bg-champagne-500/30" />
            <span>Online Worldwide</span>
          </div>
          
          <div className="text-xs text-[#dfd9ff]/20">
            Realizat cu intenție și lumină astrală.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
