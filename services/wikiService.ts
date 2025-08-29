
import { 
  WikiLatestPriceResponse, 
  WikiVolumeResponse, 
  WikiItemMapping, 
  CombinedItemData,
  WikiTimeseriesResponse
} from '../types';

const API_BASE_URL = 'https://prices.runescape.wiki/api/v1/osrs';
const USER_AGENT = 'OSRS Flipping Highlights App - Contact: your-email@example.com';

async function fetchFromApi<T,>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'User-Agent': USER_AGENT,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${endpoint}: ${response.statusText}`);
  }
  return response.json();
}

const getLatestPrices = () => fetchFromApi<WikiLatestPriceResponse>('/latest');
const getDailyVolumes = () => fetchFromApi<WikiVolumeResponse>('/volumes');
const getItemMapping = () => fetchFromApi<WikiItemMapping[]>('/mapping');

export const fetchAllData = async (): Promise<CombinedItemData[]> => {
  const [priceResponse, volumeResponse, itemMapping] = await Promise.all([
    getLatestPrices(),
    getDailyVolumes(),
    getItemMapping(),
  ]);

  const itemMap = new Map(itemMapping.map(item => [item.id, item]));
  const combinedData: CombinedItemData[] = [];

  for (const id in priceResponse.data) {
    const priceData = priceResponse.data[id];
    const mappingData = itemMap.get(parseInt(id));
    const volume = volumeResponse.data[id] || 0;

    if (mappingData && priceData.high != null && priceData.low != null && priceData.highTime != null && priceData.lowTime != null) {
      const tax = Math.min(Math.floor(priceData.high * 0.01), 5000000);
      const margin = priceData.high - priceData.low - tax;
      const roi = priceData.low > 0 ? (margin / priceData.low) * 100 : 0;
      
      // Use raw price difference to decide if item is worth showing
      if (volume > 0 || (priceData.high - priceData.low) !== 0) {
        combinedData.push({
          ...mappingData,
          high: priceData.high,
          low: priceData.low,
          highTime: priceData.highTime,
          lowTime: priceData.lowTime,
          lastUpdated: Math.max(priceData.highTime, priceData.lowTime),
          volume,
          margin,
          roi,
          tax,
          highalch: mappingData.highalch || 0,
          lowalch: mappingData.lowalch || 0,
        });
      }
    }
  }

  return combinedData;
};

export type Timestep = '5m' | '1h' | '6h';

export const fetchItemHistory = async (itemId: number, timestep: Timestep): Promise<WikiTimeseriesResponse> => {
  return fetchFromApi<WikiTimeseriesResponse>(`/timeseries?timestep=${timestep}&id=${itemId}`);
};