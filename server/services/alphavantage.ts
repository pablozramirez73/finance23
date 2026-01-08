/**
 * Alpha Vantage API Service
 * Handles all interactions with the Alpha Vantage financial data API
 */

import axios from 'axios';

const ALPHA_VANTAGE_BASE_URL = 'https://www.alphavantage.co/query';
const API_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo'; // Use 'demo' for testing

// Types for API responses
export interface QuoteData {
  symbol: string;
  price: number;
  volume: number;
  timestamp: string;
  change: number;
  changePercent: number;
}

export interface StockOverview {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  marketCap: string;
  peRatio: number;
  dividendYield: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
}

export interface HistoricalData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
  region: string;
  marketOpen: string;
  marketClose: string;
  timezone: string;
  currency: string;
  matchScore: string;
}

// Cache to reduce API calls
const cache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function getCacheKey(func: string, params: Record<string, string>): string {
  return `${func}:${JSON.stringify(params)}`;
}

function getFromCache(key: string): unknown | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: unknown): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Fetch global quote for a stock symbol
 */
export async function getGlobalQuote(symbol: string): Promise<QuoteData | null> {
  try {
    const params = { function: 'GLOBAL_QUOTE', symbol, apikey: API_KEY };
    const cacheKey = getCacheKey('GLOBAL_QUOTE', { symbol });
    
    const cached = getFromCache(cacheKey);
    if (cached) return cached as QuoteData;

    const response = await axios.get(ALPHA_VANTAGE_BASE_URL, { params });
    
    if (response.data['Global Quote']) {
      const quote = response.data['Global Quote'];
      const data: QuoteData = {
        symbol: quote['01. symbol'],
        price: parseFloat(quote['05. price']),
        volume: parseInt(quote['06. volume']),
        timestamp: quote['07. latest trading day'],
        change: parseFloat(quote['09. change']),
        changePercent: parseFloat(quote['10. change percent']),
      };
      
      setCache(cacheKey, data);
      return data;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching global quote:', error);
    return null;
  }
}

/**
 * Fetch company overview and fundamental data
 */
export async function getCompanyOverview(symbol: string): Promise<StockOverview | null> {
  try {
    const params = { function: 'OVERVIEW', symbol, apikey: API_KEY };
    const cacheKey = getCacheKey('OVERVIEW', { symbol });
    
    const cached = getFromCache(cacheKey);
    if (cached) return cached as StockOverview;

    const response = await axios.get(ALPHA_VANTAGE_BASE_URL, { params });
    
    if (response.data && response.data.Symbol) {
      const data: StockOverview = {
        symbol: response.data.Symbol,
        name: response.data.Name,
        sector: response.data.Sector,
        industry: response.data.Industry,
        marketCap: response.data.MarketCapitalization,
        peRatio: parseFloat(response.data.PERatio) || 0,
        dividendYield: parseFloat(response.data.DividendYield) || 0,
        fiftyTwoWeekHigh: parseFloat(response.data['52WeekHigh']) || 0,
        fiftyTwoWeekLow: parseFloat(response.data['52WeekLow']) || 0,
      };
      
      setCache(cacheKey, data);
      return data;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching company overview:', error);
    return null;
  }
}

/**
 * Fetch daily time series data
 */
export async function getDailyTimeSeries(
  symbol: string,
  outputSize: 'compact' | 'full' = 'compact'
): Promise<HistoricalData[] | null> {
  try {
    const params = {
      function: 'TIME_SERIES_DAILY',
      symbol,
      outputsize: outputSize,
      apikey: API_KEY,
    };
    const cacheKey = getCacheKey('TIME_SERIES_DAILY', { symbol, outputsize: outputSize });
    
    const cached = getFromCache(cacheKey);
    if (cached) return cached as HistoricalData[];

    const response = await axios.get(ALPHA_VANTAGE_BASE_URL, { params });
    
    if (response.data['Time Series (Daily)']) {
      const timeSeries = response.data['Time Series (Daily)'];
      const data: HistoricalData[] = Object.entries(timeSeries).map(([date, values]: [string, any]) => ({
        date,
        open: parseFloat(values['1. open']),
        high: parseFloat(values['2. high']),
        low: parseFloat(values['3. low']),
        close: parseFloat(values['4. close']),
        volume: parseInt(values['5. volume']),
      }));
      
      setCache(cacheKey, data);
      return data;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching daily time series:', error);
    return null;
  }
}

/**
 * Search for stocks by symbol or name
 */
export async function searchSymbols(keywords: string): Promise<SearchResult[] | null> {
  try {
    const params = { function: 'SYMBOL_SEARCH', keywords, apikey: API_KEY };
    const cacheKey = getCacheKey('SYMBOL_SEARCH', { keywords });
    
    const cached = getFromCache(cacheKey);
    if (cached) return cached as SearchResult[];

    const response = await axios.get(ALPHA_VANTAGE_BASE_URL, { params });
    
    if (response.data.bestMatches) {
      const data: SearchResult[] = response.data.bestMatches.map((match: any) => ({
        symbol: match['1. symbol'],
        name: match['2. name'],
        type: match['3. type'],
        region: match['4. region'],
        marketOpen: match['5. marketOpen'],
        marketClose: match['6. marketClose'],
        timezone: match['7. timezone'],
        currency: match['8. currency'],
        matchScore: match['9. matchScore'],
      }));
      
      setCache(cacheKey, data);
      return data;
    }
    
    return null;
  } catch (error) {
    console.error('Error searching symbols:', error);
    return null;
  }
}

/**
 * Fetch intraday time series data
 */
export async function getIntradayTimeSeries(
  symbol: string,
  interval: '1min' | '5min' | '15min' | '30min' | '60min' = '5min'
): Promise<HistoricalData[] | null> {
  try {
    const params = {
      function: 'TIME_SERIES_INTRADAY',
      symbol,
      interval,
      apikey: API_KEY,
    };
    const cacheKey = getCacheKey('TIME_SERIES_INTRADAY', { symbol, interval });
    
    const cached = getFromCache(cacheKey);
    if (cached) return cached as HistoricalData[];

    const response = await axios.get(ALPHA_VANTAGE_BASE_URL, { params });
    
    const timeSeriesKey = `Time Series (${interval})`;
    if (response.data[timeSeriesKey]) {
      const timeSeries = response.data[timeSeriesKey];
      const data: HistoricalData[] = Object.entries(timeSeries)
        .slice(0, 100) // Limit to last 100 data points
        .map(([date, values]: [string, any]) => ({
          date,
          open: parseFloat(values['1. open']),
          high: parseFloat(values['2. high']),
          low: parseFloat(values['3. low']),
          close: parseFloat(values['4. close']),
          volume: parseInt(values['5. volume']),
        }));
      
      setCache(cacheKey, data);
      return data;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching intraday time series:', error);
    return null;
  }
}

/**
 * Clear cache (useful for testing or manual refresh)
 */
export function clearCache(): void {
  cache.clear();
}

/**
 * Get cache statistics
 */
export function getCacheStats(): { size: number; entries: string[] } {
  return {
    size: cache.size,
    entries: Array.from(cache.keys()),
  };
}
