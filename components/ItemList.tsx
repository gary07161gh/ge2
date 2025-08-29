
import React from 'react';
import { CombinedItemData } from '../types';
import { ItemRow } from './ItemRow';
import { Spinner } from './Spinner';

interface ItemListProps {
  items: CombinedItemData[];
  isLoading: boolean;
  error: string | null;
  onItemClick: (item: CombinedItemData) => void;
  watchlist: Set<number>;
  onWatchlistToggle: (itemId: number) => void;
}

const TableHeader: React.FC = () => (
  <thead className="bg-black/20">
    <tr>
      <th className="py-3 px-2 w-12"></th>
      <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-zinc-400 w-2/5">Item</th>
      <th className="text-right py-3 px-4 uppercase font-semibold text-sm text-zinc-400">Price</th>
      <th className="text-right py-3 px-4 uppercase font-semibold text-sm text-zinc-400">Limit</th>
      <th className="text-right py-3 px-4 uppercase font-semibold text-sm text-zinc-400">Volume (24h)</th>
      <th className="text-right py-3 px-4 uppercase font-semibold text-sm text-zinc-400">Margin</th>
      <th className="text-right py-3 px-4 uppercase font-semibold text-sm text-zinc-400">ROI</th>
      <th className="text-right py-3 px-4 uppercase font-semibold text-sm text-zinc-400">Updated</th>
    </tr>
  </thead>
);

export const ItemList: React.FC<ItemListProps> = ({ items, isLoading, error, onItemClick, watchlist, onWatchlistToggle }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg">
        <p className="font-bold">Error loading data:</p>
        <p>{error}</p>
      </div>
    );
  }
  
  if (items.length === 0) {
    return (
       <div className="text-center bg-zinc-950 border border-zinc-800 text-zinc-500 p-8 rounded-lg">
        <p className="font-bold">No items found.</p>
        <p>Try adjusting your search or filter criteria.</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-lg shadow-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <TableHeader />
          <tbody className="divide-y divide-zinc-800">
            {items.map(item => (
              <ItemRow 
                key={item.id} 
                item={item} 
                onItemClick={onItemClick} 
                isWatched={watchlist.has(item.id)}
                onWatchlistToggle={onWatchlistToggle}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
