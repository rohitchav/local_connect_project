import React from 'react';
import { Search, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onSearch: (query: string) => void;
}

export default function Hero({ onSearch }: HeroProps) {
  return (
    <div className="relative overflow-hidden bg-slate-50 pt-16 pb-24 px-4">
      {/* Background Accents */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-6 border border-emerald-100">
            <MapPin size={14} />
            Phaltan Taluka, Satara
          </div>
          <h1 className="text-4xl sm:text-6xl font-sans font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-6">
            Find Trusted <span className="text-emerald-600">Local Services</span> in Your Village
          </h1>
          <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Connect directly with reliable electricians, plumbers, and workers across Phaltan Taluka. Simple, fast, and local.
          </p>

          <div className="relative max-w-2xl mx-auto group">
            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
              <Search size={20} />
            </div>
            <input 
              type="text"
              placeholder="Search for 'Electrician', 'Bike repair'..."
              className="w-full pl-14 pr-6 py-5 bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-lg"
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
