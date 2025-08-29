
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CombinedItemData, HistoryDataPoint } from '../types';
import { fetchItemHistory, Timestep } from '../services/wikiService';
import { formatNumber, timeAgo } from '../utils/formatters';
import { Spinner } from './Spinner';
import { PriceChart } from './PriceChart';

interface ItemDetailViewProps {
  item: CombinedItemData;
  onBack: () => void;
}

const ICON_BASE_URL = 'https://oldschool.runescape.wiki/images/';

type TimeRange = '1 day' | '1 week' | '1 month' | '6 months' | '1 year' | 'All time';

const timeRangeConfig: { [key in TimeRange]: { timestep: Timestep, days: number } } = {
  '1 day': { timestep: '5m', days: 1 },
  '1 week': { timestep: '1h', days: 7 },
  '1 month': { timestep: '6h', days: 30 },
  '6 months': { timestep: '6h', days: 180 },
  '1 year': { timestep: '6h', days: 365 },
  'All time': { timestep: '6h', days: 9999 },
};

const ChartInfoPanel: React.FC<{
    item: CombinedItemData,
    rangeData: {
        open: number | null,
        high: number | null,
        low: number | null,
        close: number | null,
        change: number | null,
        changePercent: number | null,
    },
    hoverData: HistoryDataPoint | null,
}> = ({ item, rangeData, hoverData }) => {
    
    const displayPrice = hoverData?.avgHighPrice ?? rangeData.close ?? item.high;
    const displayLowPrice = hoverData?.avgLowPrice ?? rangeData.low ?? item.low;
    
    const change = hoverData ? (hoverData.avgHighPrice ?? 0) - (rangeData.open ?? 0) : rangeData.change;
    const changePercent = hoverData && rangeData.open ? (change / rangeData.open) * 100 : rangeData.changePercent;
    
    const changeColor = change === null ? 'text-zinc-400' : change >= 0 ? 'text-green-500' : 'text-red-500';
    const Arrow = change === null ? '' : change >= 0 ? '▲' : '▼';

    return (
        <div className="px-4 pt-4 pb-2">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                      {item.name}
                    </h3>
                    <div className="flex items-baseline gap-3 mt-1">
                        <p className="text-3xl font-bold text-white">{formatNumber(displayPrice)}</p>
                         <div className={`text-lg font-semibold ${changeColor}`}>
                            <span>{Arrow} {formatNumber(change)}</span>
                            <span className="ml-2">({changePercent?.toFixed(2) ?? '0.00'}%)</span>
                         </div>
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm font-mono text-right shrink-0">
                    <span className="text-zinc-400">O:</span> <span className="text-zinc-200">{formatNumber(rangeData.open)}</span>
                    <span className="text-zinc-400">H:</span> <span className="text-zinc-200">{formatNumber(hoverData?.avgHighPrice ?? rangeData.high)}</span>
                    <span className="text-zinc-400">L:</span> <span className="text-zinc-200">{formatNumber(hoverData?.avgLowPrice ?? rangeData.low)}</span>
                    <span className="text-zinc-400">C:</span> <span className="text-zinc-200">{formatNumber(rangeData.close)}</span>
                </div>
            </div>
        </div>
    );
};


export const ItemDetailView: React.FC<ItemDetailViewProps> = ({ item, onBack }) => {
  const [history, setHistory] = useState<HistoryDataPoint[]>([]);
  const [chartIsLoading, setChartIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeRange, setActiveRange] = useState<TimeRange>('1 day');
  const [hoveredHistoryPoint, setHoveredHistoryPoint] = useState<HistoryDataPoint | null>(null);


  const getHistory = useCallback(async (range: TimeRange) => {
    try {
      setChartIsLoading(true);
      setError(null);
      const config = timeRangeConfig[range];
      const response = await fetchItemHistory(item.id, config.timestep);
      
      const cutoff = Date.now() / 1000 - config.days * 24 * 60 * 60;
      const filteredData = range === 'All time' ? response.data : response.data.filter(d => d.timestamp > cutoff);

      setHistory(filteredData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load price history.');
    } finally {
      setChartIsLoading(false);
    }
  }, [item.id]);

  useEffect(() => {
    getHistory(activeRange);
  }, [activeRange, getHistory]);
  
  const handleRangeChange = (range: TimeRange) => {
    setActiveRange(range);
  };
  
  const chartDisplayData = useMemo(() => {
    if (history.length === 0) return { open: null, high: null, low: null, close: null, change: null, changePercent: null };

    const validPoints = history.filter(p => p.avgHighPrice !== null && p.avgLowPrice !== null);
    if (validPoints.length === 0) return { open: null, high: null, low: null, close: null, change: null, changePercent: null };

    const open = validPoints[0].avgHighPrice;
    const close = validPoints[validPoints.length - 1].avgHighPrice;
    const high = Math.max(...validPoints.map(p => p.avgHighPrice!));
    const low = Math.min(...validPoints.map(p => p.avgLowPrice!));
    
    const change = close! - open!;
    const changePercent = open! > 0 ? (change / open!) * 100 : 0;

    return { open, high, low, close, change, changePercent };
  }, [history]);


  const iconUrl = `${ICON_BASE_URL}${item.icon.replace(/ /g, '_')}`;
  
  const marginColor = item.margin >= 0 ? 'text-green-500' : 'text-red-500';
  const potentialProfit = item.limit ? item.margin * item.limit : 0;
  
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <nav className="text-sm text-zinc-400 mb-4">
          <button className="hover:text-blue-400" onClick={onBack}>Highlights</button>
          <span className="mx-2">&gt;</span>
          <span className="text-white">{item.name}</span>
        </nav>
        <div className="flex items-center gap-4">
           <img src={iconUrl} alt={item.name} className="w-10 h-10 object-contain" />
           <div>
             <h2 className="text-xl text-zinc-300 flex items-center gap-3">
              Daily Summary
              {item.members && <span title="Members Only Item" className="text-xs font-bold bg-yellow-400 text-black px-2 py-0.5 rounded-full">P2P</span>}
            </h2>
             <p className="text-sm text-zinc-400 mt-1">Last traded {timeAgo(item.lastUpdated)}</p>
           </div>
        </div>
      </div>
      
      <div className="bg-zinc-950 border border-zinc-800 rounded-lg flex flex-col">
        <ChartInfoPanel item={item} rangeData={chartDisplayData} hoverData={hoveredHistoryPoint} />
        <div className="relative h-96 w-full px-2">
           <div className={`transition-opacity duration-300 ease-in-out ${chartIsLoading ? 'opacity-20' : 'opacity-100'}`}>
             {error ? (
               <div className="flex justify-center items-center h-full text-red-400">{error}</div>
             ) : (
               <PriceChart data={history} onHover={setHoveredHistoryPoint} />
             )}
           </div>
           {chartIsLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
              <Spinner />
            </div>
          )}
        </div>
        <div className="flex items-center space-x-1 p-2 self-center bg-black/20 w-full justify-center border-t border-zinc-800">
            {(Object.keys(timeRangeConfig) as TimeRange[]).map(range => (
              <button 
                key={range}
                onClick={() => handleRangeChange(range)}
                disabled={chartIsLoading}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${activeRange === range ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-white'}`}
              >
                 {chartIsLoading && activeRange === range ? '...' : range}
              </button>
            ))}
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold text-white mb-4">Key info</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <InfoStat label="Buy price" value={formatNumber(item.low)} />
          <InfoStat label="Sell price" value={formatNumber(item.high)} />
          <InfoStat label="Volume (24h)" value={formatNumber(item.volume)} />
          <InfoStat label="Buy limit" value={item.limit ? formatNumber(item.limit) : 'N/A'} />
          <InfoStat label="Tax" value={formatNumber(item.tax)} />
          <InfoStat label="Margin" value={formatNumber(item.margin)} valueColor={marginColor} isPositive={item.margin >= 0} />
          <InfoStat label="ROI" value={`${item.roi.toFixed(2)}%`} valueColor={marginColor} isPositive={item.margin >= 0} />
          <InfoStat label="Potential Profit" value={formatNumber(potentialProfit)} valueColor={marginColor} isPositive={item.margin >= 0} />
        </div>
      </div>
    </div>
  );
};


const InfoStat: React.FC<{ label: string; value: string; valueColor?: string; isPositive?: boolean }> = ({ label, value, valueColor = 'text-zinc-200', isPositive }) => (
  <div className="flex flex-col p-4 bg-zinc-950 border border-zinc-800 rounded-lg">
    <p className="text-sm text-zinc-400">{label}</p>
    <p className={`text-xl font-semibold mt-1 ${valueColor}`}>{isPositive && value !== 'N/A' && !value.startsWith('-') ? '+' : ''}{value}</p>
  </div>
);