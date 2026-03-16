import React from 'react';
import { 
  Zap, 
  Droplets, 
  Paintbrush, 
  Hammer, 
  Settings, 
  Trash2, 
  Bike, 
  MoreHorizontal,
  LucideIcon
} from 'lucide-react';
import { motion } from 'motion/react';
import { ServiceCategory } from '../types';

const categoryIcons: Record<ServiceCategory, LucideIcon> = {
  'Electrician': Zap,
  'Plumber': Droplets,
  'Painter': Paintbrush,
  'Carpenter': Hammer,
  'Appliance Repair': Settings,
  'Cleaning': Trash2,
  'Vehicle Repair': Bike,
  'Other': MoreHorizontal
};

interface CategoryCardProps {
  category: ServiceCategory;
  isActive: boolean;
  onClick: () => void;
}

export default function CategoryCard({ category, isActive, onClick }: CategoryCardProps) {
  const Icon = categoryIcons[category];

  return (
    <motion.button
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all min-w-[120px] ${
        isActive 
          ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200' 
          : 'bg-white border-slate-100 text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/30'
      }`}
    >
      <div className={`p-3 rounded-xl ${isActive ? 'bg-white/20' : 'bg-slate-50 text-emerald-600'}`}>
        <Icon size={24} />
      </div>
      <span className="text-sm font-bold whitespace-nowrap">{category}</span>
    </motion.button>
  );
}
