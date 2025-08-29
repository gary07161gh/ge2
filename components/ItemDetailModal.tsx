
import React, { useState, useEffect } from 'react';
import { CombinedItemData, HistoryDataPoint } from '../types';
import { fetchItemHistory } from '../services/wikiService';
import { formatNumber } from '../utils/formatters';
import { Spinner } from './Spinner';
import { PriceChart } from './PriceChart';

interface ItemDetailModalProps {
  item: CombinedItemData;
  onClose: () => void;
}

const ICON_BASE_URL = 'https://oldschool.runescape.wiki/images/';

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({ item, onClose }) => {
  const [history, setHistory] = useState<HistoryDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getHistory = async () => {
      try {
        setIsLoading(true);
        setError(null);
        // FIX: The fetchItemHistory function requires a timestep argument. For a 7-day view, '1h' is an appropriate timestep.
        const response = await fetchItemHistory(item.id, '1h');
        // We only want the last 7 days of data for a cleaner chart
        const sevenDaysAgo = Date.now() / 1000 - 7 * 24 * 60 * 60;
        const filteredData = response.data.filter(d => d.timestamp > sevenDaysAgo);
        setHistory(filteredData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load price history.');
      } finally {
        setIsLoading(false);
      }
    };
    getHistory();
  }, [item.id]);

  // Handle clicks outside the modal to close it
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);
  
  const iconUrl = `${ICON_BASE_URL}${item.icon.replace(/ /g, '_')}`;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-4">
            <img src={iconUrl} alt={item.name} className="w-10 h-10 object-contain" />
            <h2 className="text-xl font-bold text-white">{item.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-center">
            <Stat title="High Price" value={formatNumber(item.high)} valueColor="text-yellow-400" />
            <Stat title="Low Price" value={formatNumber(item.low)} valueColor="text-yellow-400" />
            <Stat title="Buy Limit" value={item.limit ? formatNumber(item.limit) : 'N/A'} />
            <Stat title="Volume (24h)" value={formatNumber(item.volume)} />
            <Stat title="Margin" value={`${item.margin >= 0 ? '+' : ''}${formatNumber(item.margin)}`} valueColor={item.margin > 0 ? 'text-green-400' : 'text-red-400'} />
            <Stat title="ROI" value={`${item.roi.toFixed(2)}%`} valueColor={item.roi > 0 ? 'text-green-500' : 'text-red-500'} />
            <Stat title="High Alch" value={formatNumber(item.highalch)} />
            <Stat title="Low Alch" value={formatNumber(item.lowalch)} />
          </div>
          
          {/* Chart Section */}
          <h3 className="text-lg font-semibold text-gray-300 mb-2">Price History (Last 7 Days)</h3>
          <div className="bg-gray-900 p-4 rounded-lg h-64">
            {isLoading ? (
              <div className="flex justify-center items-center h-full"><Spinner /></div>
            ) : error ? (
              <div className="flex justify-center items-center h-full text-red-400">{error}</div>
            ) : history.length > 0 ? (
              // FIX: Add the required onHover prop to the PriceChart component. An empty function is passed as the hover data is not utilized in this modal.
              <PriceChart data={history} onHover={() => {}} />
            ) : (
              <div className="flex justify-center items-center h-full text-gray-500">No recent history available.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-component for stats
const Stat: React.FC<{ title: string; value: string; valueColor?: string }> = ({ title, value, valueColor = 'text-white' }) => (
  <div className="bg-gray-700/50 p-3 rounded-md">
    <p className="text-sm text-gray-400">{title}</p>
    <p className={`text-lg font-semibold ${valueColor}`}>{value}</p>
  </div>
);