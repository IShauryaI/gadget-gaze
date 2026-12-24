
import { phones, showPrice, type Phone } from './mockData';

// Function to calculate Levenshtein distance (edit distance)
export function getEditDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  // Initialize matrix
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  // Fill in the matrix
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j - 1] === b[i - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }

  return matrix[b.length][a.length];
}

const knownWords = [
  ...new Set(phones.flatMap(({ brand, model, specs }) => `${brand} ${model} ${specs.features.join(' ')}`.toLowerCase().match(/[a-z]{4,}/g) ?? [])),
];

// Fix each word on its own, so "samsng galxy" becomes "samsung galaxy"
export function checkSpelling(term: string): { isCorrect: boolean; suggestion: string | null } {
  const words = term.toLowerCase().trim().split(/\s+/);
  const fixed = words.map((word) => {
    if (word.length < 4 || /\d/.test(word) || knownWords.includes(word)) return word;
    const [closest] = knownWords
      .map((known) => ({ known, distance: getEditDistance(word, known) }))
      .sort((a, b) => a.distance - b.distance);
    return closest.distance <= (word.length > 5 ? 2 : 1) ? closest.known : word;
  });
  const suggestion = fixed.join(' ');
  return suggestion === words.join(' ') ? { isCorrect: true, suggestion: null } : { isCorrect: false, suggestion };
}

// Function to get autocomplete suggestions
export function getAutocompleteSuggestions(query: string): string[] {
  if (!query || query.length < 2) return [];

  const lowerQuery = query.toLowerCase();
  const suggestions: string[] = [];

  // Add brand and model suggestions
  phones.forEach(phone => {
    const fullName = `${phone.brand} ${phone.model}`;
    if (fullName.toLowerCase().includes(lowerQuery)) {
      suggestions.push(fullName);
    } else if (phone.brand.toLowerCase().includes(lowerQuery)) {
      suggestions.push(phone.brand);
    } else if (phone.model.toLowerCase().includes(lowerQuery)) {
      suggestions.push(`${phone.brand} ${phone.model}`);
    }
  });

  // Add feature suggestions
  phones.forEach(phone => {
    phone.specs.features.forEach(feature => {
      if (feature.toLowerCase().includes(lowerQuery) && !suggestions.includes(feature)) {
        suggestions.push(feature);
      }
    });
  });

  // Remove duplicates and sort
  return [...new Set(suggestions)].slice(0, 5);
}

// Filter phones based on a search query
export function searchPhones(query: string): Phone[] {
  if (!query) return [];
  
  const lowerQuery = query.toLowerCase();
  // "phones under $800" becomes a price limit
  const limit = lowerQuery.match(/(?:under|below) \$?(\d+)/);
  const ignored = ['phone', 'phones', 'smartphone', 'smartphones', 'with', 'best', 'the'];
  const terms = lowerQuery
    .replace(limit?.[0] ?? '', '')
    .split(/\s+/)
    .filter(term => term.length > 0 && !ignored.includes(term));
  
  return phones.filter(phone => {
    if (limit && phone.price >= Number(limit[1])) return false;
    const searchableText = [
      phone.brand.toLowerCase(),
      phone.model.toLowerCase(),
      phone.specs.processor.toLowerCase(),
      phone.specs.display.toLowerCase(),
      phone.specs.camera.toLowerCase(),
      ...phone.specs.features.map(f => f.toLowerCase())
    ].join(' ');
    
    // Check if all terms are found in the searchable text
    return terms.every(term => searchableText.includes(term));
  });
}

// Get detailed comparison between phones
export function comparePhones(phoneId1: string, phoneId2: string): { 
  phone1: Phone | null; 
  phone2: Phone | null; 
  comparison: Record<string, { value1: string; value2: string; winner: 1 | 2 | 0 }> 
} {
  const phone1 = phones.find(p => p.id === phoneId1) || null;
  const phone2 = phones.find(p => p.id === phoneId2) || null;
  
  if (!phone1 || !phone2) {
    return { phone1, phone2, comparison: {} };
  }
  
  // Generate comparison object
  const comparison: Record<string, { value1: string; value2: string; winner: 1 | 2 | 0 }> = {
    price: {
      value1: showPrice(phone1),
      value2: showPrice(phone2),
      winner: phone1.price < phone2.price ? 1 : (phone2.price < phone1.price ? 2 : 0)
    },
    display: {
      value1: phone1.specs.display,
      value2: phone2.specs.display,
      // Simple heuristic: higher refresh rate or bigger display is better
      winner: determineDisplayWinner(phone1.specs.display, phone2.specs.display)
    },
    processor: {
      value1: phone1.specs.processor,
      value2: phone2.specs.processor,
      // Simple heuristic: newer gen generally better
      winner: determineProcessorWinner(phone1.specs.processor, phone2.specs.processor)
    },
    ram: {
      value1: phone1.specs.ram,
      value2: phone2.specs.ram,
      winner: compareRam(phone1.specs.ram, phone2.specs.ram)
    },
    battery: {
      value1: phone1.specs.battery,
      value2: phone2.specs.battery,
      winner: compareBattery(phone1.specs.battery, phone2.specs.battery)
    },
    camera: {
      value1: phone1.specs.camera,
      value2: phone2.specs.camera,
      // Simple heuristic: higher MP counts are better
      winner: determineCameraWinner(phone1.specs.camera, phone2.specs.camera)
    },
    rating: {
      value1: phone1.rating.toString(),
      value2: phone2.rating.toString(),
      winner: phone1.rating > phone2.rating ? 1 : (phone2.rating > phone1.rating ? 2 : 0)
    },
    popularity: {
      value1: phone1.searchCount.toString(),
      value2: phone2.searchCount.toString(),
      winner: phone1.searchCount > phone2.searchCount ? 1 : (phone2.searchCount > phone1.searchCount ? 2 : 0)
    }
  };
  
  return { phone1, phone2, comparison };
}

// Helper functions for comparison
function determineDisplayWinner(display1: string, display2: string): 1 | 2 | 0 {
  // Simple heuristic checking for refresh rate and display size
  const refreshRate1 = extractRefreshRate(display1);
  const refreshRate2 = extractRefreshRate(display2);
  
  if (refreshRate1 > refreshRate2) return 1;
  if (refreshRate2 > refreshRate1) return 2;
  
  // If refresh rates are the same, check display size
  const size1 = extractDisplaySize(display1);
  const size2 = extractDisplaySize(display2);
  
  if (size1 > size2) return 1;
  if (size2 > size1) return 2;
  
  return 0; // Tie
}

export function extractRefreshRate(displaySpec: string): number {
  const match = displaySpec.match(/(\d+)Hz/);
  return match ? parseInt(match[1], 10) : 60; // Default to 60Hz if not found
}

export function extractDisplaySize(displaySpec: string): number {
  const match = displaySpec.match(/(\d+\.?\d*)-inch/);
  return match ? parseFloat(match[1]) : 0;
}

function determineProcessorWinner(proc1: string, proc2: string): 1 | 2 | 0 {
  // Only chips from the same family can be ranked by their number
  const chip1 = readChip(proc1);
  const chip2 = readChip(proc2);
  if (!chip1 || !chip2 || chip1.family !== chip2.family || chip1.number === chip2.number) return 0;
  return chip1.number > chip2.number ? 1 : 2;
}

function readChip(processor: string): { family: string; number: number } | null {
  const snapdragon = processor.match(/Snapdragon (\d+)(\+?) Gen (\d+)/);
  if (snapdragon) {
    const [, series, plus, generation] = snapdragon;
    return { family: `Snapdragon ${series}`, number: Number(generation) + (plus ? 0.5 : 0) };
  }
  // Elite came after Gen 3 in the same Snapdragon 8 family
  if (processor === 'Snapdragon 8 Elite') return { family: 'Snapdragon 8', number: 4 };
  const other = processor.match(/^(?:Google |Apple )?([A-Za-z]+) ?(\d+)/);
  return other ? { family: other[1], number: Number(other[2]) } : null;
}

function compareRam(ram1: string, ram2: string): 1 | 2 | 0 {
  // Extract and compare RAM sizes
  const size1 = extractRamSize(ram1);
  const size2 = extractRamSize(ram2);
  
  if (size1 > size2) return 1;
  if (size2 > size1) return 2;
  return 0; // Tie
}

export function extractRamSize(ramSpec: string): number {
  const match = ramSpec.match(/(\d+)GB/);
  return match ? parseInt(match[1], 10) : 0;
}

function compareBattery(battery1: string, battery2: string): 1 | 2 | 0 {
  // Extract and compare battery capacities
  const capacity1 = extractBatteryCapacity(battery1);
  const capacity2 = extractBatteryCapacity(battery2);
  
  if (capacity1 > capacity2) return 1;
  if (capacity2 > capacity1) return 2;
  return 0; // Tie
}

export function extractBatteryCapacity(batterySpec: string): number {
  const match = batterySpec.match(/([\d,]+)\s*mAh/);
  return match ? parseInt(match[1].replace(/,/g, ''), 10) : 0;
}

function determineCameraWinner(camera1: string, camera2: string): 1 | 2 | 0 {
  // Extract and compare main camera megapixels
  const mp1 = extractMainCameraMp(camera1);
  const mp2 = extractMainCameraMp(camera2);
  
  if (mp1 > mp2) return 1;
  if (mp2 > mp1) return 2;
  
  // If main cameras are tied, count number of camera sensors
  const sensorCount1 = (camera1.match(/\+/g) || []).length + 1;
  const sensorCount2 = (camera2.match(/\+/g) || []).length + 1;
  
  if (sensorCount1 > sensorCount2) return 1;
  if (sensorCount2 > sensorCount1) return 2;
  
  return 0; // Tie
}

export function extractMainCameraMp(cameraSpec: string): number {
  const match = cameraSpec.match(/(\d+)MP\s+main/);
  return match ? parseInt(match[1], 10) : 0;
}

export interface Filters {
  query: string;
  brand: string;
  price: string;
  features: string[];
  sort: string;
}

export const PRICES: Record<string, { label: string; fits: (price: number) => boolean }> = {
  low: { label: 'Under $750', fits: (price) => price < 750 },
  mid: { label: '$750 to $999', fits: (price) => price >= 750 && price <= 999 },
  high: { label: '$1,000 and up', fits: (price) => price >= 1000 },
};

export const FEATURES: Record<string, { label: string; fits: (phone: Phone) => boolean }> = {
  fast: { label: 'Fast charging', fits: (phone) => phone.specs.features.some((f) => /fast charging/i.test(f)) },
  wireless: { label: 'Wireless charging', fits: (phone) => phone.specs.features.some((f) => /wireless/i.test(f)) },
  battery: { label: '5,000 mAh or more', fits: (phone) => extractBatteryCapacity(phone.specs.battery) >= 5000 },
  smooth: { label: 'Over 120 Hz', fits: (phone) => extractRefreshRate(phone.specs.display) > 120 },
};

export const SORTS: Record<string, { label: string; by: (a: Phone, b: Phone) => number }> = {
  popular: { label: 'Most searched', by: (a, b) => b.searchCount - a.searchCount },
  cheap: { label: 'Lowest price', by: (a, b) => a.price - b.price },
  battery: { label: 'Biggest battery', by: (a, b) => extractBatteryCapacity(b.specs.battery) - extractBatteryCapacity(a.specs.battery) },
  size: { label: 'Smallest screen', by: (a, b) => extractDisplaySize(a.specs.display) - extractDisplaySize(b.specs.display) },
};

export function browsePhones({ query, brand, price, features, sort }: Filters): Phone[] {
  const found = query.trim() ? searchPhones(query) : phones;
  return found
    .filter((phone) => !brand || phone.brand === brand)
    .filter((phone) => !PRICES[price] || PRICES[price].fits(phone.price))
    .filter((phone) => features.every((key) => FEATURES[key]?.fits(phone) ?? true))
    .sort((SORTS[sort] ?? SORTS.popular).by);
}
