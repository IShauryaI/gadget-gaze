// Text analysis interfaces
export interface TextAnalysis {
  phoneNumbers: string[];
  emailAddresses: string[];
  urls: string[];
}

export interface SpellCorrection {
  original: string;
  suggested: string;
}

export interface WordSuggestion {
  prefix: string;
  suggestions: string[];
}

export interface WordFrequency {
  [word: string]: number;
}
