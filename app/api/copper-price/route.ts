import { NextResponse } from 'next/server';
import { getCachedPrice, setCachedPrice } from '@/lib/copperPriceCache';

// Fallback price in case API fails (approximate USD per pound)
const FALLBACK_PRICE = 4.15;

/**
 * Fetch copper price from Metals-API.com or similar service
 * Falls back to a reasonable default if API is unavailable
 */
async function fetchCopperPrice(): Promise<number> {
  // Check cache first
  const cachedPrice = getCachedPrice();
  if (cachedPrice !== null) {
    return cachedPrice;
  }

  try {
    // Try to fetch from Metals-API
    const apiKey = process.env.METALS_API_KEY;

    if (apiKey) {
      const response = await fetch(
        `https://metals-api.com/api/latest?access_key=${apiKey}&base=USD&symbols=COPPER`,
        { next: { revalidate: 3600 } }
      );

      if (response.ok) {
        const data = await response.json();

        // Metals-API returns price per troy ounce, convert to price per pound
        // 1 pound = 14.5833 troy ounces
        if (data.rates && data.rates.COPPER) {
          const pricePerOunce = 1 / data.rates.COPPER;
          const pricePerPound = pricePerOunce * 14.5833;
          setCachedPrice(pricePerPound);
          return pricePerPound;
        }
      }
    }

    // Try alternative: fetch from London Metal Exchange via free proxy APIs
    // Or use a fallback service
    const lmeResponse = await fetch(
      'https://www.lme.com/en/api/pricing/futures/copper',
      {
        next: { revalidate: 3600 },
        headers: {
          'Accept': 'application/json',
        }
      }
    ).catch(() => null);

    if (lmeResponse && lmeResponse.ok) {
      const lmeData = await lmeResponse.json();
      // Parse LME data if available
      if (lmeData && lmeData.price) {
        const pricePerPound = lmeData.price / 2204.62; // Convert from per tonne to per pound
        setCachedPrice(pricePerPound);
        return pricePerPound;
      }
    }

  } catch (error) {
    console.error('Error fetching copper price:', error);
  }

  // Use fallback price and cache it
  setCachedPrice(FALLBACK_PRICE);
  return FALLBACK_PRICE;
}

export async function GET() {
  try {
    const price = await fetchCopperPrice();

    return NextResponse.json({
      success: true,
      price: price,
      unit: 'USD/lb',
      cached: getCachedPrice() !== null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Copper price API error:', error);

    return NextResponse.json({
      success: true,
      price: FALLBACK_PRICE,
      unit: 'USD/lb',
      cached: false,
      fallback: true,
      timestamp: new Date().toISOString(),
    });
  }
}
