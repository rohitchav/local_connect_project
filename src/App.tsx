import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { auth, db } from './firebase';
import { ServiceProvider, ServiceCategory } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CategoryCard from './components/CategoryCard';
import ProviderCard from './components/ProviderCard';
import AddProviderForm from './components/AddProviderForm';
import ProviderDetails from './components/ProviderDetails';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Loader2, AlertCircle, Home } from 'lucide-react';

const categories: ServiceCategory[] = [
  'Electrician', 'Plumber', 'Painter', 'Carpenter', 
  'Appliance Repair', 'Cleaning', 'Vehicle Repair', 'Other'
];

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'rating' | 'reviews'>('newest');
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const carouselItems = useMemo(() => ['All', ...categories], []);
  const doubledItems = useMemo(() => [...carouselItems, ...carouselItems], [carouselItems]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'providers'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ServiceProvider[];
      setProviders(data);
      setLoading(false);
    }, (error) => {
      console.error("Firestore error:", error);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredProviders = useMemo(() => {
    let result = providers.filter(p => {
      const matchesCategory = selectedCategory === 'All' || p.serviceType === selectedCategory;
      const matchesSearch = 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.serviceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.village.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'rating') {
      result = [...result].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    } else if (sortBy === 'reviews') {
      result = [...result].sort((a, b) => (b.totalReviews || 0) - (a.totalReviews || 0));
    }

    return result;
  }, [providers, selectedCategory, searchQuery, sortBy]);

  const handleNavigate = (page: string) => {
    if (page === 'add') {
      setShowAddForm(true);
    } else {
      setCurrentPage(page);
      setShowAddForm(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <Navbar 
        user={user} 
        onNavigate={handleNavigate} 
        currentPage={currentPage} 
      />

      <main>
        {currentPage === 'home' && (
          <>
            <Hero onSearch={setSearchQuery} />

            <div className="max-w-7xl mx-auto px-4 -mt-12 relative z-20 overflow-hidden">
              {/* Desktop Grid Layout */}
              <div className="hidden md:flex gap-4 overflow-x-auto pb-6 no-scrollbar">
                <motion.button
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedCategory('All')}
                  className={`flex flex-col items-center gap-3 p-6 rounded-2xl border transition-all min-w-[120px] ${
                    selectedCategory === 'All' 
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200' 
                      : 'bg-white border-slate-100 text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/30'
                  }`}
                >
                  <div className={`p-3 rounded-xl ${selectedCategory === 'All' ? 'bg-white/20' : 'bg-slate-50 text-emerald-600'}`}>
                    <Filter size={24} />
                  </div>
                  <span className="text-sm font-bold whitespace-nowrap">All Services</span>
                </motion.button>

                {categories.map(cat => (
                  <CategoryCard 
                    key={cat}
                    category={cat}
                    isActive={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                  />
                ))}
              </div>

              {/* Mobile Carousel Layout */}
              <div className="md:hidden relative group">
                <div className="flex gap-4 animate-infinite-scroll pause-on-interaction py-4 w-max">
                  {doubledItems.map((item, index) => (
                    <div key={`${item}-${index}`} className="flex-shrink-0 w-[110px]">
                      {item === 'All' ? (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedCategory('All')}
                          className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all w-full ${
                            selectedCategory === 'All' 
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' 
                              : 'bg-white border-slate-100 text-slate-600'
                          }`}
                        >
                          <div className={`p-2 rounded-xl ${selectedCategory === 'All' ? 'bg-white/20' : 'bg-slate-50 text-emerald-600'}`}>
                            <Filter size={20} />
                          </div>
                          <span className="text-xs font-bold whitespace-nowrap">All</span>
                        </motion.button>
                      ) : (
                        <div className="scale-90 origin-center">
                          <CategoryCard 
                            category={item as ServiceCategory}
                            isActive={selectedCategory === item}
                            onClick={() => setSelectedCategory(item as ServiceCategory)}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* Gradient Overlays for smooth edges */}
                <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
                <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>
              </div>
              
              {/* Mobile Swipe Hint */}
              <div className="md:hidden flex justify-center items-center gap-2 mt-2">
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1 h-1 rounded-full bg-emerald-400/40 animate-pulse" 
                      style={{ animationDelay: `${i * 0.2}s` }}
                    ></div>
                  ))}
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Swipe to explore</span>
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1 h-1 rounded-full bg-emerald-400/40 animate-pulse" 
                      style={{ animationDelay: `${(2-i) * 0.2}s` }}
                    ></div>
                  ))}
                </div>
              </div>

              <div className="py-12">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    {selectedCategory === 'All' ? 'Available Services' : `${selectedCategory}s`}
                    <span className="ml-3 text-sm font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                      {filteredProviders.length} Found
                    </span>
                  </h2>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:block">Sort By:</span>
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="text-sm font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="newest">Newest</option>
                      <option value="rating">Highest Rated</option>
                      <option value="reviews">Most Reviewed</option>
                    </select>
                  </div>
                </div>

                {loading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                    <Loader2 size={40} className="animate-spin mb-4" />
                    <p className="font-medium">Loading local services...</p>
                  </div>
                ) : filteredProviders.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProviders.map(provider => (
                      <ProviderCard 
                        key={provider.id} 
                        provider={provider} 
                        onClick={() => setSelectedProvider(provider)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                      <Search size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No services found</h3>
                    <p className="text-slate-500 max-w-xs mx-auto">
                      We couldn't find any services matching your search in Phaltan Taluka.
                    </p>
                    <button 
                      onClick={() => {setSelectedCategory('All'); setSearchQuery('');}}
                      className="mt-6 text-emerald-600 font-bold hover:underline"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="bg-slate-900 text-white py-16 px-4 mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
                <Home size={18} />
              </div>
              <span className="font-bold text-xl tracking-tight">LocaLConnect</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Connecting the community of Phaltan Taluka with trusted local workers and service providers.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-emerald-400 uppercase tracking-widest text-xs">Phaltan Taluka</h4>
            <ul className="space-y-3 text-slate-400">
              <li>Phaltan City</li>
              <li>Barad</li>
              <li>Taradgaon</li>
              <li>Sakharwadi</li>
              <li>And all surrounding villages</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-emerald-400 uppercase tracking-widest text-xs">For Workers</h4>
            <p className="text-slate-400 mb-4">Are you a local worker? List your service for free and get more customers.</p>
            <button 
              onClick={() => user ? setShowAddForm(true) : alert('Please login first')}
              className="text-emerald-400 font-bold hover:text-emerald-300 transition-colors flex items-center gap-2"
            >
              Add your listing <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-slate-800 text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} LocaLConnect. Built for the community.
        </div>
      </footer>

      <AnimatePresence>
        {showAddForm && (
          <AddProviderForm 
            onClose={() => setShowAddForm(false)} 
            onSuccess={() => setShowAddForm(false)} 
          />
        )}
        {selectedProvider && (
          <ProviderDetails 
            provider={selectedProvider} 
            onClose={() => setSelectedProvider(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ArrowRight({ size }: { size: number }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
