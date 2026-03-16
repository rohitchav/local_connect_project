import React from 'react';
import { User, LogOut, PlusCircle, Home } from 'lucide-react';
import { auth } from '../firebase';
import { signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

interface NavbarProps {
  user: any;
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function Navbar({ user, onNavigate, currentPage }: NavbarProps) {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-black/5 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => onNavigate('home')}
        >
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <Home size={24} />
          </div>
          <span className="font-sans font-bold text-xl tracking-tight text-slate-900 hidden sm:block">
            LocaL<span className="text-emerald-600">Connect</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => onNavigate('home')}
            className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${currentPage === 'home' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Browse
          </button>
          
          {user ? (
            <>
              <button 
                onClick={() => onNavigate('add')}
                className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-emerald-700 transition-all shadow-md shadow-emerald-100 active:scale-95"
              >
                <PlusCircle size={18} />
                <span className="hidden sm:inline">Add Service</span>
              </button>
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <img 
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                  alt="Avatar" 
                  className="w-8 h-8 rounded-full border border-slate-200"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </>
          ) : (
            <button 
              onClick={handleLogin}
              className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-slate-800 transition-all active:scale-95"
            >
              <User size={18} />
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
