
import React from 'react';
import { ActiveTab, SortKey } from '../types';
import { timeAgo } from '../utils/formatters';

interface FilterBarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  sortBy: SortKey;
  setSortBy: (key: SortKey) => void;
  lastRefreshed: Date | null;
}

const tabs: { id: ActiveTab; label: string }[] = [
  { id: 'latest', label: 'Latest' },
  { id: 'top', label: 'Top' },
  { id: 'f2p', label: 'F2P' },
  { id: 'watchlist', label: 'Watchlist' },
];

const sortOptions: { id: SortKey; label: string }[] = [
  { id: 'margin', label: 'Margin' },
  { id: 'roi', label: 'ROI' },
  { id: 'volume', label: 'Volume' },
  { id: 'updated', label: 'Updated' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  activeTab,
  setActiveTab,
  searchTerm,
  setSearchTerm,
  sortBy,
  setSortBy,
  lastRefreshed,
}) => {
  return (
    <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-lg mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex bg-black/20 rounded-md p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-300 hover:bg-zinc-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative flex-grow max-w-xs">
          <input
            type="text"
            placeholder="Search for an item..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-md py-2 px-4 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Sort Options */}
        <div className="flex items-center gap-2">
           <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="bg-zinc-900 border border-zinc-700 rounded-md py-2 px-3 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
                {sortOptions.map(opt => (
                    <option key={opt.id} value={opt.id}>Sort by: {opt.label}</option>
                ))}
            </select>
        </div>
      </div>
      {lastRefreshed && (
        <p className="text-right text-xs text-zinc-400 mt-3">
          Last updated: {timeAgo(Math.floor(lastRefreshed.getTime() / 1000))}
        </p>
      )}
    </div>
  );
};
