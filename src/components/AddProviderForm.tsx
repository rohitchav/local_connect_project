import React, { useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ServiceCategory } from '../types';

interface AddProviderFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

const categories: ServiceCategory[] = [
  'Electrician', 'Plumber', 'Painter', 'Carpenter', 
  'Appliance Repair', 'Cleaning', 'Vehicle Repair', 'Other'
];

export default function AddProviderForm({ onClose, onSuccess }: AddProviderFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    serviceType: 'Electrician' as ServiceCategory,
    village: '',
    phone: '',
    whatsapp: '',
    experience: 1,
    description: ''
  });
  const [sameAsPhone, setSameAsPhone] = useState(false);

  const handleSameAsPhone = (checked: boolean) => {
    setSameAsPhone(checked);
    if (checked) {
      setFormData(prev => ({ ...prev, whatsapp: prev.phone }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    // Basic validation for digits only
    const phoneRegex = /^\d+$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Phone number must contain only digits.');
      return;
    }
    if (formData.whatsapp && !phoneRegex.test(formData.whatsapp)) {
      setError('WhatsApp number must contain only digits.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await addDoc(collection(db, 'providers'), {
        ...formData,
        ownerUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        averageRating: 0,
        totalReviews: 0
      });
      onSuccess();
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'providers');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-900">Add Your Service</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-2 text-sm">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
              <input 
                required
                type="text"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                placeholder="e.g. Rahul Patil"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Service Type</label>
              <select 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                value={formData.serviceType}
                onChange={(e) => setFormData({...formData, serviceType: e.target.value as ServiceCategory})}
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Village / Area</label>
              <input 
                required
                type="text"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                placeholder="e.g. Phaltan City"
                value={formData.village}
                onChange={(e) => setFormData({...formData, village: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
              <input 
                required
                type="tel"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
                placeholder="10 digit mobile"
                value={formData.phone}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData(prev => {
                    const next = { ...prev, phone: val };
                    if (sameAsPhone) next.whatsapp = val;
                    return next;
                  });
                }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">WhatsApp Number</label>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-400 cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  checked={sameAsPhone}
                  onChange={(e) => handleSameAsPhone(e.target.checked)}
                />
                Same as phone
              </label>
            </div>
            <input 
              type="tel"
              disabled={sameAsPhone}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all disabled:opacity-60"
              placeholder="WhatsApp number (optional)"
              value={formData.whatsapp}
              onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Years of Experience</label>
            <input 
              type="number"
              min="0"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              value={formData.experience}
              onChange={(e) => setFormData({...formData, experience: parseInt(e.target.value)})}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Work Description</label>
            <textarea 
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all h-24 resize-none"
              placeholder="Tell customers about your skills and services..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <button 
            disabled={loading}
            type="submit"
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Saving...' : <><Save size={20} /> List My Service</>}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}
