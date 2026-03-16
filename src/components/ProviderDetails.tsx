import React, { useState, useEffect } from 'react';
import { X, Phone, MapPin, Calendar, Star, User, MessageSquare, MessageCircle, Send, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ServiceProvider, Review } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, doc, setDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';

interface ProviderDetailsProps {
  provider: ServiceProvider;
  onClose: () => void;
}

export default function ProviderDetails({ provider, onClose }: ProviderDetailsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'reviews'),
      where('providerId', '==', provider.id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];
      setReviews(data);
      
      if (auth.currentUser) {
        const existingReview = data.find(r => r.userId === auth.currentUser?.uid);
        if (existingReview) {
          setUserReview(existingReview);
          setRating(existingReview.rating);
          setComment(existingReview.comment || '');
        }
      }
      
      setLoadingReviews(false);
    });

    return () => unsubscribe();
  }, [provider.id]);

  const handleCall = () => {
    window.location.href = `tel:${provider.phone}`;
  };

  const handleWhatsApp = () => {
    if (!provider.whatsapp) return;
    const message = encodeURIComponent(`Hello, I found your service on LocaLConnect and I need help with ${provider.serviceType}. Are you available?`);
    window.open(`https://wa.me/91${provider.whatsapp}?text=${message}`, '_blank');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || rating === 0) return;

    setSubmitting(true);
    const reviewId = `${provider.id}_${auth.currentUser.uid}`;
    
    try {
      const isNew = !userReview;
      
      await setDoc(doc(db, 'reviews', reviewId), {
        providerId: provider.id,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        userPhoto: auth.currentUser.photoURL || '',
        rating,
        comment,
        createdAt: serverTimestamp()
      });

      // Update provider summary stats
      const providerRef = doc(db, 'providers', provider.id);
      if (isNew) {
        const newTotal = (provider.totalReviews || 0) + 1;
        const newAvg = ((provider.averageRating || 0) * (provider.totalReviews || 0) + rating) / newTotal;
        await updateDoc(providerRef, {
          totalReviews: increment(1),
          averageRating: newAvg
        });
      } else {
        // Recalculate average if rating changed
        const oldRating = userReview.rating;
        if (oldRating !== rating) {
          const newAvg = ((provider.averageRating || 0) * (provider.totalReviews || 0) - oldRating + rating) / (provider.totalReviews || 1);
          await updateDoc(providerRef, {
            averageRating: newAvg
          });
        }
      }

      if (!isNew) {
        // Success message or state update handled by onSnapshot
      }
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 5000);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `providers/${provider.id}/reviews`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden relative my-8"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="h-32 bg-emerald-600 relative">
          <div className="absolute -bottom-10 left-8">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center text-emerald-600 border-4 border-white">
              <User size={40} />
            </div>
          </div>
        </div>

        <div className="pt-12 px-8 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 mb-1">{provider.name}</h2>
              <div className="flex items-center gap-2 text-emerald-600 font-bold">
                <span className="bg-emerald-50 px-3 py-1 rounded-full text-xs">{provider.serviceType}</span>
                <span className="text-slate-300">•</span>
                <div className="flex items-center gap-1">
                  <Star size={14} fill="currentColor" className="text-amber-500" />
                  <span className="text-slate-600 text-sm">{provider.experience}+ Years Experience</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2">
              {provider.whatsapp && (
                <button 
                  onClick={handleWhatsApp}
                  className="flex items-center justify-center gap-2 bg-emerald-500 text-white px-5 py-3 rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 active:scale-95 text-sm"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </button>
              )}
              <button 
                onClick={handleCall}
                className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-95 text-sm"
              >
                <Phone size={18} />
                Call
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="text-slate-400 mb-1 flex items-center gap-2">
                <MapPin size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Location</span>
              </div>
              <p className="font-bold text-slate-800 text-sm">{provider.village}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="text-slate-400 mb-1 flex items-center gap-2">
                <Star size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Rating</span>
              </div>
              <p className="font-bold text-slate-800 text-sm">
                {provider.totalReviews ? `${provider.averageRating?.toFixed(1)} (${provider.totalReviews} reviews)` : 'No ratings'}
              </p>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="text-slate-400 mb-1 flex items-center gap-2">
                <Calendar size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Listed On</span>
              </div>
              <p className="font-bold text-slate-800 text-sm">
                {provider.createdAt?.toDate().toLocaleDateString() || 'Recently'}
              </p>
            </div>
          </div>

          <div className="space-y-8">
            {/* About Section */}
            <section>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
                <MessageSquare size={22} className="text-emerald-600" />
                About Service
              </h3>
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 leading-relaxed text-slate-600 text-sm md:text-base">
                {provider.description || "The provider hasn't added a detailed description yet."}
              </div>
            </section>

            {/* Rating Section */}
            <section className="border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-slate-900">
                  {userReview ? 'Your Review' : 'Rate this service'}
                </h3>
                {userReview && (
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Rated
                  </span>
                )}
              </div>
              
              {auth.currentUser ? (
                <form onSubmit={handleSubmitReview} className="bg-white">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                            className="transition-all duration-200 hover:scale-110 active:scale-90"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star 
                              size={22} 
                              fill={(hoverRating || rating) >= star ? '#f59e0b' : 'transparent'} 
                              className={`transition-colors duration-200 ${
                                (hoverRating || rating) >= star ? 'text-amber-500' : 'text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-tight">
                        {rating > 0 ? `${rating} Stars` : 'Select'}
                      </span>
                    </div>
                    
                    <div className="flex gap-2">
                      <textarea
                        placeholder="Feedback (optional)..."
                        className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all h-10 resize-none text-xs text-slate-700 shadow-inner"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                      
                      <button
                        disabled={submitting || rating === 0}
                        type="submit"
                        className="px-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-md shadow-emerald-100 active:scale-95"
                      >
                        {submitting ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Send size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                  <p className="text-slate-500 font-medium text-xs">Login to rate this provider.</p>
                </div>
              )}
            </section>

            {/* Bottom Close Button */}
            <div className="pt-8 flex flex-col items-center gap-4">
              <button 
                onClick={onClose}
                className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-200"
              >
                Close Details
              </button>
              <p className="text-xs text-slate-400 font-medium italic">LocaLConnect • Phaltan Taluka</p>
            </div>
          </div>
        </div>

        {/* Success Toast */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[70] bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-bold"
            >
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                <Star size={14} fill="white" />
              </div>
              Review Submitted Successfully!
              <button 
                onClick={() => setShowSuccess(false)}
                className="ml-2 p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
