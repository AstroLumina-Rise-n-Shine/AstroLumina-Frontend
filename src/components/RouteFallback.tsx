const RouteFallback: React.FC = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070614]">
      <div className="relative">
        <div className="h-16 w-16 animate-spin rounded-full border-2 border-champagne-500/20 border-t-champagne-500 shadow-[0_0_20px_rgba(212,175,55,0.2)]" />
        <div className="absolute inset-0 h-16 w-16 animate-pulse rounded-full bg-champagne-500/5 blur-xl" />
      </div>
    </div>
  );
};

export default RouteFallback;
