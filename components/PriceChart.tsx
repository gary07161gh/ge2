import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { HistoryDataPoint } from '../types';
import { formatNumber } from '../utils/formatters';

interface PriceChartProps {
  data: HistoryDataPoint[];
  onHover: (dataPoint: HistoryDataPoint | null) => void;
}

// Helper function to generate an SVG path for a line, handling gaps in data.
function generateLinePath(
  data: HistoryDataPoint[],
  key: 'avgHighPrice' | 'avgLowPrice',
  xScale: (t: number) => number,
  yScalePrice: (p: number) => number
): string {
  let path = '';
  let segment: [number, number][] = [];

  const finishSegment = () => {
    if (segment.length > 1) {
      path += `M${segment.map(p => p.join(',')).join('L')}`;
    }
    segment = [];
  };

  for (const d of data) {
    const price = d[key];
    if (price !== null) {
      segment.push([xScale(d.timestamp), yScalePrice(price)]);
    } else {
      finishSegment();
    }
  }
  finishSegment();
  return path;
}

// Helper function to generate a filled area path, handling gaps in data.
function generateAreaPath(
  data: HistoryDataPoint[],
  key: 'avgHighPrice' | 'avgLowPrice',
  xScale: (t: number) => number,
  yScalePrice: (p: number) => number,
  y0: number
): string {
  let path = '';
  let segment: [number, number][] = [];

  const closeSegment = () => {
    if (segment.length > 1) {
      const firstPoint = segment[0];
      const lastPoint = segment[segment.length - 1];
      path += `M${firstPoint.join(',')}L${segment.slice(1).map(p => p.join(',')).join('L')}L${lastPoint[0]},${y0}L${firstPoint[0]},${y0}Z`;
    }
    segment = [];
  };

  for (const d of data) {
    const price = d[key];
    if (price !== null) {
      segment.push([xScale(d.timestamp), yScalePrice(price)]);
    } else {
      closeSegment();
    }
  }
  closeSegment();
  return path;
}

export const PriceChart: React.FC<PriceChartProps> = ({ data, onHover }) => {
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  const [hoveredData, setHoveredData] = useState<HistoryDataPoint | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const width = containerRef.current?.clientWidth ?? 500;
  const height = containerRef.current?.clientHeight ?? 240;

  const margin = { top: 5, right: 60, bottom: 20, left: 5 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const priceChartHeight = innerHeight * 0.75;
  const volumeChartHeight = innerHeight * 0.20;

  const { priceMin, priceMax, timeMin, timeMax, volumeMax, priceRange } = useMemo(() => {
    if (data.length < 1) return { priceMin: 0, priceMax: 0, timeMin: 0, timeMax: 0, volumeMax: 1, priceRange: 1 };
    
    const prices = data.flatMap(d => [d.avgHighPrice, d.avgLowPrice]).filter(p => p !== null) as number[];
    const priceMin = prices.length > 0 ? Math.min(...prices) : 0;
    const priceMax = prices.length > 0 ? Math.max(...prices) : 1;
    
    const timeMin = data[0].timestamp;
    const timeMax = data[data.length - 1].timestamp;
    
    const volumeMax = Math.max(...data.map(d => (d.highPriceVolume || 0) + (d.lowPriceVolume || 0)), 1);
    
    const priceRange = priceMax - priceMin === 0 ? priceMax * 0.1 || 1 : priceMax - priceMin;
    return { priceMin, priceMax, timeMin, timeMax, volumeMax, priceRange };
  }, [data]);

  const xScale = useCallback((timestamp: number) => ((timestamp - timeMin) / (timeMax - timeMin)) * innerWidth, [timeMin, timeMax, innerWidth]);
  const yScalePrice = useCallback((price: number) => priceChartHeight - ((price - priceMin) / priceRange) * priceChartHeight * 0.9, [priceMin, priceRange, priceChartHeight]);
  const yScaleVolume = useCallback((volume: number) => (volume / volumeMax) * volumeChartHeight, [volumeMax, volumeChartHeight]);

  const highPricePath = useMemo(() => generateLinePath(data, 'avgHighPrice', xScale, yScalePrice), [data, xScale, yScalePrice]);
  const lowPricePath = useMemo(() => generateLinePath(data, 'avgLowPrice', xScale, yScalePrice), [data, xScale, yScalePrice]);
  const highAreaPath = useMemo(() => generateAreaPath(data, 'avgHighPrice', xScale, yScalePrice, priceChartHeight), [data, xScale, yScalePrice, priceChartHeight]);
  
  const yAxisLabels = useMemo(() => {
    if (priceRange <= 1 && priceMin === 0) return [];
    const ticks = 5;
    return Array.from({ length: ticks }, (_, i) => {
      const value = priceMin + (priceRange / (ticks - 1)) * i;
      return { value, y: yScalePrice(value) };
    });
  }, [priceMin, priceRange, yScalePrice]);

  const xAxisLabels = useMemo(() => {
    if (timeMax === timeMin) return [];
    const ticks = Math.min(Math.floor(innerWidth / 100), 5);
    return Array.from({ length: ticks }, (_, i) => {
      const timestamp = timeMin + ((timeMax - timeMin) / (ticks - 1)) * i;
      const date = new Date(timestamp * 1000);
      const timeDiffDays = (timeMax - timeMin) / (60 * 60 * 24);

      let label: string;
      if (timeDiffDays <= 2) {
        label = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      } else {
        label = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      }
      
      return { label, x: xScale(timestamp) };
    });
  }, [timeMin, timeMax, xScale, innerWidth]);

  const findClosestPoint = useCallback((targetTimestamp: number): HistoryDataPoint | null => {
    if (!data || data.length === 0) return null;
    let closest = data[0];
    let minDiff = Math.abs(closest.timestamp - targetTimestamp);
    for (const point of data) {
      const diff = Math.abs(point.timestamp - targetTimestamp);
      if (diff < minDiff) {
        minDiff = diff;
        closest = point;
      }
    }
    return closest;
  }, [data]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (data.length === 0) return;
    const { left } = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - left - margin.left;
    const y = event.clientY - event.currentTarget.getBoundingClientRect().top;
    
    if (x < 0 || x > innerWidth) {
      handleMouseLeave();
      return;
    }
    
    const percentX = x / innerWidth;
    const targetTimestamp = timeMin + percentX * (timeMax - timeMin);
    const closestPoint = findClosestPoint(targetTimestamp);
    
    if (hoveredData?.timestamp !== closestPoint?.timestamp) {
      setHoveredData(closestPoint);
      onHover(closestPoint);
    }
    setMousePosition({ x: event.clientX - left, y });
  };

  const handleMouseLeave = () => {
    setHoveredData(null);
    onHover(null);
    setMousePosition(null);
  };
  
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      // Force re-render on resize
    });
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  if (!data || data.length < 2) {
    return <div className="text-zinc-500 flex items-center justify-center h-full">Not enough data to display chart.</div>;
  }
  
  const hoveredX = hoveredData ? xScale(hoveredData.timestamp) : null;

  return (
    <div className="relative w-full h-full select-none" ref={containerRef} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="high-area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${margin.left}, ${margin.top})`}>
          {yAxisLabels.map(({ value, y }) => (
            <g key={value} className="text-zinc-700">
              <line x1={0} x2={innerWidth} y1={y} y2={y} stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,3"/>
              <text x={innerWidth + 8} y={y} dy="0.32em" textAnchor="start" fontSize="11" fill="currentColor" className="text-zinc-400 font-mono">
                {formatNumber(Math.round(value))}
              </text>
            </g>
          ))}
          
          {xAxisLabels.map(({ label, x }) => (
             <text key={`${label}-${x}`} x={x} y={innerHeight} dy="-4" textAnchor="middle" fontSize="11" className="fill-current text-zinc-400 font-sans">
              {label}
            </text>
          ))}
          
          <path d={highAreaPath} fill="url(#high-area-gradient)" stroke="none" />
          
          <path d={highPricePath} fill="none" stroke="#f97316" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <path d={lowPricePath} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

          <g transform={`translate(0, ${priceChartHeight + 5})`}>
            {data.map((d) => {
                const x = xScale(d.timestamp);
                const barWidth = Math.max(1, innerWidth / data.length * 0.5);
                const totalVol = (d.highPriceVolume || 0) + (d.lowPriceVolume || 0);
                const volHeight = yScaleVolume(totalVol);
                const barColor = d.avgHighPrice && d.avgLowPrice ? (d.avgHighPrice > d.avgLowPrice ? '#f97316' : '#3b82f6') : '#6b7280';
                return (
                  <rect 
                    key={d.timestamp} 
                    x={x - barWidth/2} 
                    y={volumeChartHeight - volHeight} 
                    width={barWidth} 
                    height={volHeight} 
                    fill={barColor} 
                    opacity={0.4} />
                )
            })}
          </g>

          {hoveredData && hoveredX !== null && (
            <g pointerEvents="none">
              <line x1={hoveredX} y1={0} x2={hoveredX} y2={innerHeight} stroke="rgba(200, 200, 200, 0.5)" strokeWidth="1" strokeDasharray="3,3" />
              {hoveredData.avgHighPrice !== null && <circle cx={hoveredX} cy={yScalePrice(hoveredData.avgHighPrice)} r="5" fill="#f97316" stroke="#000" strokeWidth="1.5" filter="url(#glow)" />}
              {hoveredData.avgLowPrice !== null && <circle cx={hoveredX} cy={yScalePrice(hoveredData.avgLowPrice)} r="5" fill="#3b82f6" stroke="#000" strokeWidth="1.5" filter="url(#glow)" />}
            </g>
          )}
        </g>
      </svg>
      {hoveredData && mousePosition && (
        <div 
          className="absolute bg-zinc-950/80 backdrop-blur-sm border border-zinc-700 rounded-lg p-2.5 text-xs text-zinc-200 pointer-events-none shadow-2xl"
          style={{ 
            left: mousePosition.x + 20, 
            top: mousePosition.y + 20,
            transform: mousePosition.x > width * 0.7 ? 'translateX(calc(-100% - 40px))' : 'translateX(0)',
          }}
        >
          <p className="font-semibold mb-1">{new Date(hoveredData.timestamp * 1000).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
          <div className="space-y-0.5 font-mono">
              <p><span className="text-zinc-400">High:</span> <span className="font-semibold text-orange-400">{formatNumber(hoveredData.avgHighPrice)}</span></p>
              <p><span className="text-zinc-400">Low: </span> <span className="font-semibold text-blue-400">{formatNumber(hoveredData.avgLowPrice)}</span></p>
              <p className="border-t border-zinc-700 pt-0.5 mt-1"><span className="text-zinc-400">Vol: </span> <span>{formatNumber((hoveredData.highPriceVolume || 0) + (hoveredData.lowPriceVolume || 0))}</span></p>
          </div>
        </div>
      )}
    </div>
  );
};
