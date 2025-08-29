
import React from 'react';
import { CombinedItemData } from '../types';
import { HighlightCard } from './HighlightCard';
import { formatNumber } from '../utils/formatters';

interface HighlightsDashboardProps {
  lists: { [key: string]: CombinedItemData[] };
  onItemClick: (item: CombinedItemData) => void;
  onViewCategory: (categoryKey: string, filterTerm?: string) => void;
  searchTerm: string;
  watchlist: Set<number>;
  onWatchlistToggle: (itemId: number) => void;
}

export const HighlightsDashboard: React.FC<HighlightsDashboardProps> = ({ lists, onItemClick, onViewCategory, searchTerm, watchlist, onWatchlistToggle }) => {
  const cardConfig = [
    { key: 'topGainers', title: 'Top Gainers', statRenderer: (item: CombinedItemData) => ({ value: `+${formatNumber(item.margin)}`, color: 'text-green-500' }) },
    { key: 'topLosers', title: 'Top Losers', statRenderer: (item: CombinedItemData) => ({ value: `${formatNumber(item.margin)}`, color: 'text-red-500' }) },
    { key: 'highVolumeProfit', title: 'High Volume Profit', statRenderer: (item: CombinedItemData) => ({ value: `+${formatNumber(item.margin * item.volume)}`, color: 'text-green-500' }) },
    { key: 'largestMargins', title: 'Largest Margins', statRenderer: (item: CombinedItemData) => ({ value: `+${formatNumber(item.margin)}`, color: 'text-green-500' }) },
    { key: 'mostProfitable', title: 'Most Profitable', statRenderer: (item: CombinedItemData) => ({ value: `${item.roi.toFixed(1)}%`, color: 'text-green-500' }) },
    { key: 'mostProfitableF2P', title: 'Most Profitable F2P', statRenderer: (item: CombinedItemData) => ({ value: `${item.roi.toFixed(1)}%`, color: 'text-green-500' }) },
    { key: 'taxFreeProfit', title: 'Tax-free Profit', statRenderer: (item: CombinedItemData) => ({ value: `+${formatNumber(item.margin * item.volume)}`, color: 'text-green-500' }) },
    { key: 'mostExpensive', title: 'Most Expensive', statRenderer: (item: CombinedItemData) => ({ value: '', color: '' }) },
    { key: 'profitableAlchs', title: 'Profitable Alchs', statRenderer: (item: CombinedItemData) => ({ value: `+${formatNumber((item.highalch || 0) - item.low)}`, color: 'text-green-500' }) },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {cardConfig.map(config => (
        <HighlightCard
          key={config.key}
          title={config.title}
          items={lists[config.key] || []}
          onItemClick={onItemClick}
          onViewMore={() => onViewCategory(config.key, searchTerm)}
          searchTerm={searchTerm}
          statRenderer={config.statRenderer}
          watchlist={watchlist}
          onWatchlistToggle={onWatchlistToggle}
        />
      ))}
    </div>
  );
};
