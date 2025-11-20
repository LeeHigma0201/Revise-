interface CachedPrice {
  price: number;
  timestamp: number;
}

let priceCache: CachedPrice | null = null;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

export function getCachedPrice(): number | null {
  if (!priceCache) return null;

  const now = Date.now();
  if (now - priceCache.timestamp > CACHE_DURATION) {
    priceCache = null;
    return null;
  }

  return priceCache.price;
}

export function setCachedPrice(price: number): void {
  priceCache = {
    price,
    timestamp: Date.now(),
  };
}
