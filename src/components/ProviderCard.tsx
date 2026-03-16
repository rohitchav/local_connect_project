import React from 'react';
import { MapPin, Phone, Star, ArrowRight, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { ServiceProvider } from '../types';

interface ProviderCardProps {
  provider: ServiceProvider;
  onClick: () => void;
}

export default function ProviderCard({ provider, onClick }: ProviderCardProps) {
  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!provider.whatsapp) return;
    const message = encodeURIComponent(`Hello, I found your service on LocaLConnect and I need help with ${provider.serviceType}. Are you available?`);
    window.open(`https://wa.me/91${provider.whatsapp}?text=${message}`, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all group cursor-pointer"
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors">
            <span className="text-xl font-bold">{provider.name.charAt(0)}</span>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{provider.name}</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                {provider.serviceType}
              </span>
              {provider.totalReviews ? (
                <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                  <Star size={12} fill="currentColor" />
                  <span>{provider.averageRating?.toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">({provider.totalReviews})</span>
                </div>
              ) : (
                <span className="text-[10px] text-slate-400 font-medium italic">No ratings</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <span className="text-xs font-bold">{provider.experience}+ yrs</span>
        </div>
      </div>

      <div className="space-y-2 mb-6">
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <MapPin size={14} />
          <span>{provider.village}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 text-sm">
          <Phone size={14} />
          <span>+91 {provider.phone}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
        {provider.whatsapp && (
          <button 
            onClick={handleWhatsApp}
            className="flex-1 flex items-center justify-center gap-1 bg-emerald-500 text-white py-2 rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all active:scale-95"
          >
            <MessageCircle size={14} />
            WhatsApp
          </button>
        )}
        <div className="flex-1 flex items-center justify-center gap-1 text-emerald-600 font-bold text-xs">
          Details
          <ArrowRight size={14} />
        </div>
      </div>
    </motion.div>
  );
}
