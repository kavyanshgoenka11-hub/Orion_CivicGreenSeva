
import React from 'react';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  onSwitchView: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onSwitchView }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">C</div>
            <h1 className="text-xl font-bold text-slate-800 hidden sm:block">Civic<span className="text-emerald-500">Green</span></h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end mr-2">
              <span className="text-sm font-semibold text-slate-700">{user.name}</span>
              <span className="text-xs text-slate-500 capitalize">{user.role}</span>
            </div>
            
            <button 
              onClick={onSwitchView}
              className="text-xs px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors font-medium"
            >
              Switch to {user.role === 'citizen' ? 'Authority' : 'Citizen'}
            </button>
            
            <button 
              onClick={onLogout}
              className="text-sm text-slate-500 hover:text-red-500 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>
      
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-500">© 2025 CivicGreen Platform. Making our cities smarter & greener.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
