import React, { useMemo } from 'react';
import { CombinedItemData } from '../types';
import { Tooltip } from './Tooltip';

interface HighlightCardProps {
  title: string;
  items: CombinedItemData[];
  onItemClick: (item: CombinedItemData) => void;
  onViewMore: () => void;
  searchTerm: string;
  statRenderer: (item: CombinedItemData) => { value: string; color: string };
  watchlist: Set<number>;
  onWatchlistToggle: (itemId: number) => void;
}

const ICON_BASE_URL = 'https://oldschool.runescape.wiki/images/';

export const HighlightCard: React.FC<HighlightCardProps> = ({ title, items, onItemClick, onViewMore, searchTerm, statRenderer, watchlist, onWatchlistToggle }) => {
  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    return items.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [items, searchTerm]);
  
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-lg shadow-lg flex flex-col min-h-[300px]">
      <div className="flex justify-between items-center p-4 border-b border-zinc-800">
        <h3 className="font-semibold text-white">{title}</h3>
        <button onClick={onViewMore} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">More &gt;</button>
      </div>
      <div className="p-2 space-y-1 flex-grow">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => {
            const stat = statRenderer(item);
            const isWatched = watchlist.has(item.id);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-zinc-800/50 group transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                   <Tooltip text={isWatched ? "Remove from watchlist" : "Add to watchlist"}>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onWatchlistToggle(item.id); }}
                      className="text-zinc-600 hover:text-yellow-400 transition-colors flex-shrink-0" 
                      aria-label={isWatched ? "Remove from watchlist" : "Add to watchlist"}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill={isWatched ? '#fbbf24' : 'none'} stroke={isWatched ? '#fbbf24' : 'currentColor'}>
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  </Tooltip>
                  <img src={`${ICON_BASE_URL}${item.icon.replace(/ /g, '_')}`} alt={item.name} className="w-8 h-8 object-contain flex-shrink-0" />
                  <button onClick={() => onItemClick(item)} className="text-zinc-200 hover:underline truncate" title={item.name}>
                      {item.name}
                  </button>
                </div>
                {stat.value && (
                  <span className={`font-mono text-sm font-semibold ${stat.color} flex-shrink-0`}>
                    {stat.value}
                  </span>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
            {searchTerm ? 'No items match your search.' : 'No data available.'}
          </div>
        )}
      </div>
    </div>
  );
};
