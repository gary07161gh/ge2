
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { HighlightsDashboard } from './components/HighlightsDashboard';
import { ItemDetailView } from './components/ItemDetailView';
import { Spinner } from './components/Spinner';
import { fetchAllData } from './services/wikiService';
import { CombinedItemData, ActiveTab, SortKey } from './types';
import { formatNumber } from './utils/formatters';
import { FilterBar } from './components/FilterBar';
import { ItemList } from './components/ItemList';
import { Tooltip } from './components/Tooltip';

// Type definitions for different views
type View = 'dashboard' | 'itemDetail' | 'categoryDetail' | 'screener';

// --- Category Detail View Component ---
interface CategoryDetailViewProps {
  title: string;
  description:string;
  items: CombinedItemData[];
  categoryKey: string;
  onBack: () => void;
  onItemClick: (item: CombinedItemData) => void;
  watchlist: Set<number>;
  onWatchlistToggle: (itemId: number) => void;
}

type CategorySortKey = 'name' | 'margin' | 'roi' | 'potentialProfit';

const CategoryItemRow: React.FC<{ 
  item: CombinedItemData; 
  onItemClick: (item: CombinedItemData) => void; 
  showPotentialProfit: boolean;
  isWatched: boolean;
  onWatchlistToggle: (itemId: number) => void;
}> = ({ item, onItemClick, showPotentialProfit, isWatched, onWatchlistToggle }) => {
  const ICON_BASE_URL = 'https://oldschool.runescape.wiki/images/';
  const iconUrl = `${ICON_BASE_URL}${item.icon.replace(/ /g, '_')}`;
  
  const margin = item.margin;
  const roi = item.roi;
  const changeColor = margin >= 0 ? 'text-green-400' : 'text-red-500';
  const potentialProfit = item.margin * (item.limit || 0);

  return (
    <tr className="border-b border-zinc-800 last:border-b-0 hover:bg-zinc-900 transition-colors duration-150">
      <td className="p-4">
        <div className="flex items-center gap-4">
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
          <img src={iconUrl} alt={item.name} className="w-8 h-8 object-contain" />
          <button onClick={() => onItemClick(item)} className="text-zinc-200 hover:underline text-left">
            {item.name}
          </button>
        </div>
      </td>
      <td className={`p-4 text-right font-mono ${changeColor}`}>
        {margin >= 0 ? '+' : ''}{formatNumber(margin)}
      </td>
      <td className={`p-4 text-right font-mono ${changeColor}`}>
        {roi.toFixed(2)}%
      </td>
      {showPotentialProfit && (
        <td className={`p-4 text-right font-mono ${potentialProfit >= 0 ? 'text-green-400' : 'text-red-500'}`}>
          {potentialProfit >= 0 ? '+' : ''}{formatNumber(potentialProfit)}
        </td>
      )}
    </tr>
  );
};

const CategoryDetailView: React.FC<CategoryDetailViewProps> = ({ title, description, items, onBack, onItemClick, watchlist, onWatchlistToggle }) => {
  const [sortKey, setSortKey] = useState<CategorySortKey>('margin');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');

  const showPotentialProfit = useMemo(() => items.some(item => item.limit && item.limit > 0), [items]);

  const sortedAndFilteredItems = useMemo(() => {
    const filtered = searchTerm
      ? items.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
      : items;
    
    return [...filtered].sort((a, b) => {
      let valA, valB;
      switch(sortKey) {
        case 'name':
          valA = a.name; valB = b.name; break;
        case 'margin':
          valA = a.margin; valB = b.margin; break;
        case 'roi':
          valA = a.roi; valB = b.roi; break;
        case 'potentialProfit':
          valA = a.margin * (a.limit || 0); valB = b.margin * (b.limit || 0); break;
        default: return 0;
      }
      
      if (sortDirection === 'asc') {
        if (typeof valA === 'string' && typeof valB === 'string') return valA.localeCompare(valB);
        return (valA as number) - (valB as number);
      } else {
        if (typeof valA === 'string' && typeof valB === 'string') return valB.localeCompare(valA);
        return (valB as number) - (valA as number);
      }
    });
  }, [items, sortKey, sortDirection, searchTerm]);

  const handleSort = (key: CategorySortKey) => {
    if (key === sortKey) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

  const SortableHeader: React.FC<{ columnKey: CategorySortKey; children: React.ReactNode, className?: string }> = ({ columnKey, children, className }) => {
    const isSorting = sortKey === columnKey;
    const arrow = sortDirection === 'desc' ? '▼' : '▲';
    return (
      <th className={`p-4 text-left uppercase text-xs font-semibold text-zinc-400 cursor-pointer hover:text-white ${className}`} onClick={() => handleSort(columnKey)}>
        {children} {isSorting && <span className="ml-1">{arrow}</span>}
      </th>
    );
  }

  return (
    <div className="animate-fade-in">
       <nav className="text-sm text-zinc-400 mb-4">
          <button className="hover:text-blue-400" onClick={onBack}>Highlights</button>
          <span className="mx-2">&gt;</span>
          <span className="text-white">{title}</span>
        </nav>
      <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6 mb-6">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <p className="text-zinc-400 mt-1">{description}</p>
      </div>

      <div className="relative mb-6">
        <input
          type="text"
          placeholder="Filter items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-md py-2 pl-10 pr-4 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <svg className="w-5 h-5 text-zinc-500 absolute top-1/2 left-3 -translate-y-1/2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      
      <div className="bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-black/20">
            <tr>
              <SortableHeader columnKey="name">Item</SortableHeader>
              <SortableHeader columnKey="margin" className="text-right">Margin</SortableHeader>
              <SortableHeader columnKey="roi" className="text-right">ROI</SortableHeader>
              {showPotentialProfit && <SortableHeader columnKey="potentialProfit" className="text-right">Potential Profit</SortableHeader>}
            </tr>
          </thead>
          <tbody>
            {sortedAndFilteredItems.map(item => (
              <CategoryItemRow 
                key={item.id} 
                item={item} 
                onItemClick={onItemClick} 
                showPotentialProfit={showPotentialProfit}
                isWatched={watchlist.has(item.id)}
                onWatchlistToggle={onWatchlistToggle}
              />
            ))}
          </tbody>
        </table>
        {sortedAndFilteredItems.length === 0 && (
          <div className="text-center p-8 text-zinc-500">
            <p>No items match your filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};


// --- Item Screener View Component ---
interface ItemScreenerViewProps {
  items: CombinedItemData[];
  onItemClick: (item: CombinedItemData) => void;
  lastRefreshed: Date | null;
  watchlist: Set<number>;
  onWatchlistToggle: (itemId: number) => void;
}
const ItemScreenerView: React.FC<ItemScreenerViewProps> = ({ items, onItemClick, lastRefreshed, watchlist, onWatchlistToggle }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('latest');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<SortKey>('margin');

    const filteredAndSortedItems = useMemo(() => {
        let filteredItems = items;

        if (activeTab === 'f2p') {
            filteredItems = filteredItems.filter(item => !item.members);
        } else if (activeTab === 'top') {
            filteredItems = filteredItems.filter(item => item.roi > 1 && item.volume > 100 && item.margin > 100);
        } else if (activeTab === 'watchlist') {
            filteredItems = filteredItems.filter(item => watchlist.has(item.id));
        }

        if (searchTerm) {
            filteredItems = filteredItems.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        return [...filteredItems].sort((a, b) => {
            switch (sortBy) {
                case 'margin': return b.margin - a.margin;
                case 'roi': return b.roi - a.roi;
                case 'volume': return b.volume - a.volume;
                case 'updated': return b.lastUpdated - a.lastUpdated;
                default: return 0;
            }
        });
    }, [items, activeTab, searchTerm, sortBy, watchlist]);
    
    return (
        <div className="animate-fade-in">
            <FilterBar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                sortBy={sortBy}
                setSortBy={setSortBy}
                lastRefreshed={lastRefreshed}
            />
            <ItemList
                items={filteredAndSortedItems}
                isLoading={false} // Loading is handled by parent
                error={null}
                onItemClick={onItemClick}
                watchlist={watchlist}
                onWatchlistToggle={onWatchlistToggle}
            />
        </div>
    );
}

// --- Main App Component ---
const App: React.FC = () => {
    const [view, setView] = useState<View>('dashboard');
    const [allItems, setAllItems] = useState<CombinedItemData[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedItem, setSelectedItem] = useState<CombinedItemData | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<{ key: string, title: string, description: string } | null>(null);
    const [headerSearchTerm, setHeaderSearchTerm] = useState('');
    const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
    const [watchlist, setWatchlist] = useState<Set<number>>(new Set());

    useEffect(() => {
        try {
            const savedWatchlist = localStorage.getItem('osrsFlippingWatchlist');
            if (savedWatchlist) {
                setWatchlist(new Set(JSON.parse(savedWatchlist)));
            }
        } catch (e) {
            console.error("Failed to load watchlist from localStorage", e);
        }
    }, []);

    const toggleWatchlistItem = (itemId: number) => {
        const newWatchlist = new Set(watchlist);
        if (newWatchlist.has(itemId)) {
            newWatchlist.delete(itemId);
        } else {
            newWatchlist.add(itemId);
        }
        setWatchlist(newWatchlist);
        try {
            localStorage.setItem('osrsFlippingWatchlist', JSON.stringify(Array.from(newWatchlist)));
        } catch (e) {
            console.error("Failed to save watchlist to localStorage", e);
        }
    };

    const fetchData = useCallback(async () => {
        // Don't set loading to true on background refresh
        if (allItems.length === 0) {
            setIsLoading(true);
        }
        setError(null);
        try {
            const data = await fetchAllData();
            setAllItems(data);
            setLastRefreshed(new Date());
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [allItems.length]);

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5 * 60 * 1000); // Refresh every 5 minutes
        return () => clearInterval(interval);
    }, [fetchData]);

    const getCategoryItems = useCallback((categoryKey: string): CombinedItemData[] => {
      switch (categoryKey) {
          case 'topGainers':
              return [...allItems].sort((a, b) => b.roi - a.roi).filter(item => item.roi > 0);
          case 'topLosers':
              return [...allItems].sort((a, b) => a.roi - b.roi).filter(item => item.roi < 0);
          case 'highVolumeProfit':
              return [...allItems].sort((a, b) => (b.margin * b.volume) - (a.margin * a.volume)).filter(item => item.margin > 0);
          case 'largestMargins':
              return [...allItems].sort((a, b) => b.margin - a.margin).filter(item => item.margin > 0);
          case 'mostProfitable':
              return [...allItems].sort((a, b) => b.roi - a.roi).filter(item => item.margin > 0 && item.volume > 0);
          case 'mostProfitableF2P':
              return [...allItems].sort((a, b) => b.roi - a.roi).filter(item => !item.members && item.margin > 0 && item.volume > 0);
          case 'taxFreeProfit':
              return [...allItems].filter(item => item.tax === 0 && item.margin > 0).sort((a, b) => b.margin - a.margin);
          case 'mostExpensive':
              return [...allItems].sort((a, b) => b.high - a.high);
          case 'profitableAlchs':
              return [...allItems].filter(item => item.highalch > item.low && item.limit && item.limit > 0).sort((a,b) => (b.highalch - b.low) - (a.highalch - a.low));
          default:
              return allItems;
      }
    }, [allItems]);

    const dashboardLists = useMemo(() => {
        if (!allItems.length) return {};
        const keys = ['topGainers', 'topLosers', 'highVolumeProfit', 'largestMargins', 'mostProfitable', 'mostProfitableF2P', 'taxFreeProfit', 'mostExpensive', 'profitableAlchs'];
        const lists: { [key: string]: CombinedItemData[] } = {};
        for (const key of keys) {
            lists[key] = getCategoryItems(key).slice(0, 5);
        }
        return lists;
    }, [allItems, getCategoryItems]);

    const categoryDefinitions = useMemo(() => ({
      topGainers: { title: 'Top Gainers', description: 'Items with the highest return on investment (ROI) recently.' },
      topLosers: { title: 'Top Losers', description: 'Items with the most significant negative return on investment recently.' },
      highVolumeProfit: { title: 'High Volume Profit', description: 'Items with high trading volume and positive margins.' },
      largestMargins: { title: 'Largest Margins', description: 'Items with the largest raw profit margin per flip.' },
      mostProfitable: { title: 'Most Profitable', description: 'A balanced list of highly profitable items.' },
      mostProfitableF2P: { title: 'Most Profitable F2P', description: 'The most profitable items available to free-to-play users.' },
      taxFreeProfit: { title: 'Tax-free Profit', description: 'Profitable items that are exempt from the Grand Exchange tax.' },
      mostExpensive: { title: 'Most Expensive', description: 'The most expensive items currently on the Grand Exchange.' },
      profitableAlchs: { title: 'Profitable Alchs', description: 'Items that can be bought and high-alched for a profit.' },
    }), []);
    
    const searchFilteredLists = useMemo(() => {
        if (!headerSearchTerm) return dashboardLists;
        const lowercasedFilter = headerSearchTerm.toLowerCase();
        const filtered: { [key: string]: CombinedItemData[] } = {};
        for (const key in dashboardLists) {
            filtered[key] = dashboardLists[key].filter(item => item.name.toLowerCase().includes(lowercasedFilter));
        }
        return filtered;
    }, [headerSearchTerm, dashboardLists]);

    const handleItemClick = (item: CombinedItemData) => {
        setSelectedItem(item);
        setView('itemDetail');
    };
    
    const handleBackToDashboard = () => {
        setView('dashboard');
        setSelectedItem(null);
        setSelectedCategory(null);
    };

    const handleBackFromCategory = () => {
      setView('dashboard');
      setSelectedCategory(null);
    }

    const handleViewCategory = useCallback((categoryKey: string) => {
        const definition = categoryDefinitions[categoryKey as keyof typeof categoryDefinitions];
        if (definition) {
            setSelectedCategory({
                key: categoryKey,
                ...definition
            });
            setView('categoryDetail');
        }
    }, [categoryDefinitions]);
    
    const handleNavigate = (targetView: View) => {
        setView(targetView);
    };

    const renderContent = () => {
        if (isLoading && allItems.length === 0) {
            return <div className="flex justify-center items-center h-[calc(100vh-10rem)]"><Spinner /></div>;
        }
        if (error) {
            return <div className="text-center p-4 m-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg"><p className="font-bold">Error fetching data:</p><p>{error}</p></div>;
        }
        
        switch(view) {
            case 'itemDetail':
                return selectedItem && <ItemDetailView item={selectedItem} onBack={handleBackToDashboard} />;
            case 'categoryDetail':
                return selectedCategory && (
                    <CategoryDetailView
                        title={selectedCategory.title}
                        description={selectedCategory.description}
                        items={getCategoryItems(selectedCategory.key)}
                        categoryKey={selectedCategory.key}
                        onBack={handleBackFromCategory}
                        onItemClick={handleItemClick}
                        watchlist={watchlist}
                        onWatchlistToggle={toggleWatchlistItem}
                    />
                );
            case 'screener':
                return <ItemScreenerView items={allItems} onItemClick={handleItemClick} lastRefreshed={lastRefreshed} watchlist={watchlist} onWatchlistToggle={toggleWatchlistItem} />;
            case 'dashboard':
            default:
                return <HighlightsDashboard lists={searchFilteredLists} onItemClick={handleItemClick} onViewCategory={handleViewCategory} searchTerm={headerSearchTerm} watchlist={watchlist} onWatchlistToggle={toggleWatchlistItem} />;
        }
    };
    
    return (
        <div className="min-h-screen bg-black">
            <Header onSearch={setHeaderSearchTerm} searchTerm={headerSearchTerm} onNavigate={handleNavigate} currentView={view} />
            <main className="container mx-auto px-4 py-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default App;
