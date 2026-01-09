// Utility functions for country-related operations

/**
 * Get flag emoji for a country
 * Returns the flag emoji or a generic globe emoji if not found
 */
export const getCountryFlag = (country: string): string => {
  const flagMap: Record<string, string> = {
    "United Kingdom": "🇬🇧",
    "United States": "🇺🇸",
    "Canada": "🇨🇦",
    "Australia": "🇦🇺",
    "Ireland": "🇮🇪",
    "France": "🇫🇷",
    "Germany": "🇩🇪",
    "Italy": "🇮🇹",
    "Spain": "🇪🇸",
    "Portugal": "🇵🇹",
    "Netherlands": "🇳🇱",
    "Belgium": "🇧🇪",
    "Switzerland": "🇨🇭",
    "Austria": "🇦🇹",
    "Poland": "🇵🇱",
    "Sweden": "🇸🇪",
    "Norway": "🇳🇴",
    "Denmark": "🇩🇰",
    "Finland": "🇫🇮",
    "Greece": "🇬🇷",
    "India": "🇮🇳",
    "China": "🇨🇳",
    "Japan": "🇯🇵",
    "South Korea": "🇰🇷",
    "Brazil": "🇧🇷",
    "Mexico": "🇲🇽",
    "Argentina": "🇦🇷",
    "Egypt": "🇪🇬",
    "South Africa": "🇿🇦",
    "New Zealand": "🇳🇿",
    "Israel": "🇮🇱",
    "Turkey": "🇹🇷",
    "Russia": "🇷🇺",
    "Ukraine": "🇺🇦",
  };

  return flagMap[country] || "🌐";
};

/**
 * Get a short country code for display
 */
export const getCountryCode = (country: string): string => {
  const codeMap: Record<string, string> = {
    "United Kingdom": "UK",
    "United States": "US",
    "Canada": "CA",
    "Australia": "AU",
    "Ireland": "IE",
    "France": "FR",
    "Germany": "DE",
    "Italy": "IT",
    "Spain": "ES",
    "Portugal": "PT",
    "Netherlands": "NL",
    "Belgium": "BE",
    "Switzerland": "CH",
    "Austria": "AT",
    "Poland": "PL",
    "Sweden": "SE",
    "Norway": "NO",
    "Denmark": "DK",
    "Finland": "FI",
    "Greece": "GR",
  };

  return codeMap[country] || country.substring(0, 2).toUpperCase();
};

/**
 * Format acquisition method for display
 */
export const formatAcquisitionMethod = (method: string): string => {
  const methodMap: Record<string, string> = {
    birth_jus_soli: "Birth in country",
    birth_jus_sanguinis: "Birth by descent",
    naturalization: "Naturalization",
    marriage: "Marriage",
    adoption: "Adoption",
    registration: "Registration",
  };

  return methodMap[method] || method;
};
