import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-secondary pt-16 pb-32 isolate">
      {/* Background Gradients - Optimized with hardware acceleration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-primary/20 rounded-full blur-[120px] opacity-50 pointer-events-none transform-gpu translate-z-0"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-accent text-sm font-medium mb-8 animate-fade-in-up">
          <Sparkles size={14} className="mr-2" />
          <span>New: AI Ad Generator Live</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 leading-tight">
          Marketing at the Speed of <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-accent">Artificial Intelligence</span>
        </h1>
        
        <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-400 mb-10">
          Nexus Digital combines expert strategy with cutting-edge AI tools to 10x your growth. 
          Generate content, optimize SEO, and scale ads in seconds.
        </p>
        
        <div className="flex justify-center gap-4">
          <Link to="/register" className="inline-flex items-center px-8 py-4 border border-transparent text-base font-medium rounded-full shadow-sm text-white bg-primary hover:bg-indigo-500 transition-all hover:scale-105 active:scale-95">
            Start Free Trial
            <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
          </Link>
          <a href="#services" className="inline-flex items-center px-8 py-4 border border-slate-700 text-base font-medium rounded-full text-slate-300 bg-slate-900/50 hover:bg-slate-800 transition-all hover:scale-105 active:scale-95">
            View Services
          </a>
        </div>

        {/* Mock Interface Preview */}
        <div className="mt-20 relative mx-auto max-w-4xl">
          <div className="relative rounded-xl bg-slate-900/50 border border-slate-800 shadow-2xl p-2 backdrop-blur-sm transform-gpu transition-transform hover:scale-[1.01] duration-500">
            <div className="absolute top-0 left-0 right-0 h-10 bg-slate-800/50 rounded-t-xl border-b border-slate-700 flex items-center px-4 space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="pt-10">
              <img src="https://picsum.photos/1200/600" alt="Dashboard Preview" className="rounded-lg opacity-80" loading="lazy" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};