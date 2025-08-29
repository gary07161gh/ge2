
export interface PriceData {
  high: number | null;
  highTime: number | null;
  low: number | null;
  lowTime: number | null;
}

export interface WikiLatestPriceResponse {
  data: { [key: string]: PriceData };
}

export interface WikiVolumeResponse {
  data: { [key: string]: number };
  timestamp: number;
}

export interface WikiItemMapping {
  id: number;
  name: string;
  members: boolean;
  limit?: number;
  value: number;
  highalch?: number;
  lowalch?: number;
  icon: string;
}

export interface CombinedItemData extends WikiItemMapping {
  high: number;
  low: number;
  highTime: number;
  lowTime: number;
  lastUpdated: number;
  volume: number;
  margin: number;
  roi: number;
  tax: number;
  highalch: number;
  lowalch: number;
}

export interface HistoryDataPoint {
  timestamp: number;
  avgHighPrice: number | null;
  avgLowPrice: number | null;
  highPriceVolume: number;
  lowPriceVolume: number;
}

export interface WikiTimeseriesResponse {
  data: HistoryDataPoint[];
}

export type ActiveTab = 'latest' | 'top' | 'f2p' | 'watchlist';
export type SortKey = 'margin' | 'roi' | 'volume' | 'updated';
