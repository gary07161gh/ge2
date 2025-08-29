
import React from 'react';
import { CombinedItemData } from '../types';
import { formatNumber, timeAgo } from '../utils/formatters';
import { Tooltip } from './Tooltip';

interface ItemRowProps {
  item: CombinedItemData;
  onItemClick: (item: CombinedItemData) => void;
  isWatched: boolean;
  onWatchlistToggle: (itemId: number) => void;
}

const ICON_BASE_URL = 'https://oldschool.runescape.wiki/images/';

const ROI_GAIN_THRESHOLD = 5; // 5% ROI
const ROI_LOSS_THRESHOLD = -2; // -2% ROI
const HIGH_VOLUME_THRESHOLD_RATIO = 1; // Daily volume is greater than the 4h limit

export const ItemRow: React.FC<ItemRowProps> = ({ item, onItemClick, isWatched, onWatchlistToggle }) => {
  const iconUrl = `${ICON_BASE_URL}${item.icon.replace(/ /g, '_')}`;

  const marginColor = item.margin > 0 ? 'text-green-400' : item.margin < 0 ? 'text-red-400' : 'text-zinc-400';
  const roiColor = item.roi > 0 ? 'text-green-500' : item.roi < 0 ? 'text-red-500' : 'text-zinc-400';

  const isSignificantGain = item.roi > ROI_GAIN_THRESHOLD;
  const isSignificantLoss = item.roi < ROI_LOSS_THRESHOLD;
  const isHighVolume = item.limit && item.volume > 0 ? (item.volume / item.limit) > HIGH_VOLUME_THRESHOLD_RATIO : false;

  return (
    <tr 
      className="hover:bg-zinc-900 transition-colors duration-150"
    >
      <td className="py-3 px-2 text-center">
         <Tooltip text={isWatched ? "Remove from watchlist" : "Add to watchlist"}>
            <button 
              onClick={() => onWatchlistToggle(item.id)}
              className="text-zinc-600 hover:text-yellow-400 transition-colors" 
              aria-label={isWatched ? "Remove from watchlist" : "Add to watchlist"}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill={isWatched ? '#fbbf24' : 'none'} stroke={isWatched ? '#fbbf24' : 'currentColor'}>
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          </Tooltip>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center">
          <img src={iconUrl} alt={item.name} className="w-8 h-8 mr-4 object-contain" />
          <div className="flex items-center">
            <button 
              onClick={() => onItemClick(item)}
              className="font-medium text-white text-left hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1"
            >
              {item.name}
            </button>
            <div className="flex items-center gap-1.5 ml-2">
              {isSignificantGain && (
                <Tooltip text={`High ROI: ${item.roi.toFixed(1)}%`}>
                  <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </Tooltip>
              )}
              {isSignificantLoss && (
                <Tooltip text={`Significant Loss: ${item.roi.toFixed(1)}%`}>
                   <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </Tooltip>
              )}
              {isHighVolume && item.limit && (
                <Tooltip text={`High Volume: daily volume is ${(item.volume / item.limit).toFixed(1)}x the 4h limit`}>
                   <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-500"></span>
                  </span>
                </Tooltip>
              )}
            </div>
          </div>
        </div>
      </td>
      <td className="text-right py-3 px-4">
        <div className="flex flex-col items-end">
          <span className="text-yellow-400">{formatNumber(item.high)}</span>
          <span className="text-sm text-zinc-400">{formatNumber(item.low)}</span>
        </div>
      </td>
      <td className="text-right py-3 px-4 text-zinc-300">{item.limit ? formatNumber(item.limit) : 'N/A'}</td>
      <td className="text-right py-3 px-4 text-zinc-300">{formatNumber(item.volume)}</td>
      <td className={`text-right py-3 px-4 font-semibold ${marginColor}`}>
        {item.margin >= 0 ? '+' : ''}{formatNumber(item.margin)}
      </td>
      <td className={`text-right py-3 px-4 font-semibold ${roiColor}`}>
        {item.roi.toFixed(2)}%
      </td>
      <td className="text-right py-3 px-4 text-sm text-zinc-400">{timeAgo(item.lastUpdated)}</td>
    </tr>
  );
};
