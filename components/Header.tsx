import React from 'react';

type View = 'dashboard' | 'itemDetail' | 'categoryDetail' | 'screener';

interface HeaderProps {
  onSearch: (term: string) => void;
  searchTerm: string;
  onNavigate: (view: View) => void;
  currentView: View;
}

export const Header: React.FC<HeaderProps> = ({ onSearch, searchTerm, onNavigate, currentView }) => {
  const getNavClass = (view: View) => {
    return currentView === view
      ? 'text-white font-semibold border-b-2 border-blue-500 pb-1'
      : 'text-zinc-400 hover:text-white transition-colors';
  };

  return (
    <header className="bg-black/50 border-b border-zinc-800 backdrop-blur-sm sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-bold text-white tracking-wide">
              <span className="text-blue-400">OSRS</span>Flipping
            </h1>
            <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
              <button onClick={() => onNavigate('screener')} type="button" className={getNavClass('screener')}>
                Item Screener
              </button>
              <button onClick={() => onNavigate('dashboard')} type="button" className={getNavClass('dashboard')}>
                Market Highlights
              </button>
              <button onClick={() => {}} type="button" className="text-zinc-600 cursor-not-allowed">News</button>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => onSearch(e.target.value)}
                className="w-48 md:w-64 bg-zinc-900/50 border border-zinc-700 rounded-md py-1.5 pl-3 pr-8 text-sm text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
               <svg className="w-4 h-4 text-zinc-400 absolute top-1/2 right-3 -translate-y-1/2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};