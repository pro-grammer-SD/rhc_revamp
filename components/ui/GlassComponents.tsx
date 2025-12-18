'use client';

import React, { useEffect, useState } from 'react';

export const GlassCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-2xl p-6 transition-all duration-300 ${className}`}>
    {children}
  </div>
);

export const GlassButton = ({ children, onClick, variant = 'primary', className = "", disabled = false }: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'danger' | 'ghost'; 
  className?: string;
  disabled?: boolean;
}) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-white/20 hover:bg-white/30 text-white border border-white/10 shadow-[0_4px_14px_0_rgba(255,255,255,0.1)]",
    danger: "bg-red-500/20 hover:bg-red-500/30 text-red-100 border border-red-500/30",
    ghost: "hover:bg-white/10 text-white/80 hover:text-white"
  };

  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export const GlassInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    {...props}
    className={`w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white/30 transition-all ${props.className}`}
  />
);

export const GlassSelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className="relative">
    <select 
      {...props}
      className={`w-full appearance-none bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-white/20 cursor-pointer ${props.className}`}
    >
      {props.children}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white/60">
      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
    </div>
  </div>
);

export const PageTitle = ({ title, icon: Icon }: { title: string; icon?: any }) => (
  <div className="flex items-center gap-3 mb-6">
    {Icon && <div className="p-2 bg-white/10 rounded-lg"><Icon className="w-6 h-6 text-white" /></div>}
    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
      {title}
    </h1>
  </div>
);

export const Loader = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
  </div>
);

export const Skeleton = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse bg-white/5 rounded ${className}`} />
);

export const ChartSkeleton = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  
  if (!mounted) return <div className="w-full h-full bg-white/5 animate-pulse rounded" />;

  return (
    <div className="w-full h-full flex items-end gap-2 p-4">
      {[1,2,3,4,5,6,7].map(i => (
        <div key={i} className="flex-1 bg-white/5 rounded-t-sm" style={{ height: `${20 + (i * 10) % 60}%` }} />
      ))}
    </div>
  );
};

export const CardSkeleton = () => (
  <GlassCard className="h-24 flex items-center justify-between">
    <div className="flex gap-4 items-center w-full">
       <Skeleton className="w-10 h-10 rounded-full" />
       <div className="space-y-2 flex-1">
         <Skeleton className="h-4 w-32" />
         <Skeleton className="h-3 w-20" />
       </div>
       <Skeleton className="h-8 w-12" />
    </div>
  </GlassCard>
);