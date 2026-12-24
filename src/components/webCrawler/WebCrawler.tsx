import React, { useMemo, useState } from 'react';
import { FrequencyAnalyzer, SpellChecker, TextAnalyzer } from '@/utils/webcrawler';

const EXAMPLE = `The display has a 120Hz refresh rate with teh best colors. The battery is 4500mAh.
Contact support@example.com or 555-010-0199, or visit https://example.com/about for more.`;

const WebCrawler: React.FC = () => {
  const [text, setText] = useState(EXAMPLE);
  const found = useMemo(() => {
    const { emailAddresses, phoneNumbers, urls } = TextAnalyzer.analyzeText(text);
    const common = Object.entries(FrequencyAnalyzer.countWordFrequencies(text)).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return {
      'Emails': emailAddresses,
      'Phone numbers': phoneNumbers,
      'Links': urls,
      'Spelling': SpellChecker.checkSpelling(text).map(({ original, suggested }) => `${original}: ${suggested}`),
      'Most used words': common.map(([word, count]) => `${word}: ${count}`),
    };
  }, [text]);

  return (
    <div className="page max-w-4xl py-8 sm:py-10">
      <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Text reader</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">Paste text from any page to find contact details, links and common words. It stays in your browser.</p>
      <label htmlFor="page-text" className="mt-6 block font-semibold">Text to read</label>
      <textarea id="page-text" rows={6} value={text} onChange={(event) => setText(event.target.value)} className="mt-1 w-full rounded-md border border-input bg-card p-3" />
      <dl className="mt-6 divide-y border-y" aria-live="polite">
        {Object.entries(found).map(([title, items]) => (
          <div key={title} className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr]">
            <dt className="font-semibold">{title}</dt>
            <dd className="break-words">{[...new Set(items)].join(', ') || <span className="text-muted-foreground">None found</span>}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default WebCrawler;
