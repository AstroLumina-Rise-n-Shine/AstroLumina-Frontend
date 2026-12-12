export const getNavbarStyles = () => {
  return {
    navClasses:
      "fixed top-4 left-[50%] -translate-x-[50%] z-50 w-full max-w-[92%] max-w-7xl transition-all duration-500 ease-luxury bg-[#0d0d26]/80 backdrop-blur-2xl border border-[rgba(212,175,55,0.18)] rounded-[2rem] shadow-[0_12px_40px_rgba(3,2,12,0.65)] hover:border-[rgba(212,175,55,0.35)]",
    linkClasses:
      "relative text-[#dfd9ff] hover:text-white px-5 py-2.5 rounded-xl text-base font-medium transition-all duration-300 ease-luxury cursor-pointer group overflow-hidden",
    mobileLinkClasses:
      "text-[#dfd9ff] hover:text-white block px-5 py-3 rounded-xl text-lg font-medium transition-all duration-300 ease-luxury cursor-pointer hover:bg-[#141238]/60",
    logoClasses:
      "font-display text-xl font-bold champagne-gradient-text hover:brightness-125 transition-all duration-500 ease-luxury cursor-pointer",
  };
};
