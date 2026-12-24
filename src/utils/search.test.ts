import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FrequencyAnalyzer, TextAnalyzer } from './webcrawler';
import { getPhonesByBrand, phones, popularSearches } from './mockData';
import { browsePhones, checkSpelling, comparePhones, getAutocompleteSuggestions, getEditDistance, searchPhones } from './searchUtils';

describe('search', () => {
  it('finds a phone by any part of its name', () => {
    expect(searchPhones('galaxy s24').map((phone) => phone.id)).toEqual(['samsungs24ultra']);
    expect(searchPhones('nokia')).toEqual([]);
  });

  it('understands a price limit', () => {
    const found = searchPhones('phones under $800');
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((phone) => phone.price < 800)).toBe(true);
  });

  it('gives a result for every popular search', () => {
    for (const search of popularSearches) expect(searchPhones(search).length, search).toBeGreaterThan(0);
  });

  it('fixes spelling word by word', () => {
    expect(checkSpelling('samsng galxy').suggestion).toBe('samsung galaxy');
    expect(checkSpelling('pixel 8 pro')).toEqual({ isCorrect: true, suggestion: null });
    expect(getEditDistance('kitten', 'sitting')).toBe(3);
  });

  it('suggests at most five names', () => {
    expect(getAutocompleteSuggestions('gal')).toContain('Samsung Galaxy S24 Ultra');
    expect(getAutocompleteSuggestions('g').length).toBeLessThanOrEqual(5);
    expect(getPhonesByBrand('apple')).toHaveLength(1);
  });
});

describe('compare', () => {
  it('reads battery sizes with a comma', () => {
    expect(comparePhones('iphone15pro', 'samsungs24ultra').comparison.battery.winner).toBe(2);
    const sizes = phones.map((phone) => Number(phone.specs.battery.replace(/\D/g, '')));
    phones.forEach((phone, i) => phones.forEach((other, j) => {
      const expected = sizes[i] === sizes[j] ? 0 : sizes[i] > sizes[j] ? 1 : 2;
      expect(comparePhones(phone.id, other.id).comparison.battery.winner).toBe(expected);
    }));
  });

  it('does not rank chips from different families', () => {
    expect(comparePhones('iphone15pro', 'samsungs24ultra').comparison.processor.winner).toBe(0);
  });
});

describe('photos', () => {
  it('every phone has a photo file with a credit, or a drawing', () => {
    for (const phone of phones) {
      expect(Boolean(phone.photo) !== Boolean(phone.look), phone.id).toBe(true);
      expect(existsSync(`public/phones/${phone.id}.webp`), phone.id).toBe(Boolean(phone.photo));
    }
  });
});

describe('browse', () => {
  const all = { query: '', brand: '', price: '', features: [], sort: 'popular' };

  it('combines filters and sorts', () => {
    const cheap = browsePhones({ ...all, price: 'mid', features: ['battery'], sort: 'cheap' });
    expect(cheap.map((phone) => phone.price)).toEqual([799, 999]);
    expect(browsePhones({ ...all, sort: 'size' })[0].id).toBe('iphone15pro');
    expect(browsePhones({ ...all, brand: 'Apple', features: ['smooth'] })).toEqual([]);
  });

  it('never changes the list of phones', () => {
    const before = phones.map((phone) => phone.id);
    browsePhones({ ...all, sort: 'cheap' });
    expect(phones.map((phone) => phone.id)).toEqual(before);
  });
});

describe('page text', () => {
  it('finds contact details once and without the final dot', () => {
    expect(TextAnalyzer.analyzeText('Mail a@b.co, call 555-010-0199. See https://b.co/x.')).toEqual({
      emailAddresses: ['a@b.co'], phoneNumbers: ['555-010-0199'], urls: ['https://b.co/x'],
    });
  });

  it('counts words, even odd ones', () => {
    expect({ ...FrequencyAnalyzer.countWordFrequencies('The the constructor') }).toEqual({ the: 2, constructor: 1 });
  });
});
