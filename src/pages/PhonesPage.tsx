import { useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Plus, Search } from 'lucide-react';
import PhonePicture from '@/components/PhoneDrawing';
import { useCompare } from '@/hooks/use-compare';
import { phones, popularSearches, showPrice } from '@/utils/mockData';
import { FEATURES, PRICES, SORTS, browsePhones, checkSpelling, getAutocompleteSuggestions } from '@/utils/searchUtils';

const brands = [...new Set(phones.map((phone) => phone.brand))].sort();

const PhonesPage = () => {
  const [params, setParams] = useSearchParams();
  const { chosen, toggle } = useCompare();
  const listId = useId();
  const [text, setText] = useState(params.get('q') ?? '');
  const filters = useMemo(() => ({
    query: params.get('q') ?? '',
    brand: brands.find((brand) => brand.toLowerCase() === params.get('brand')?.toLowerCase()) ?? '',
    price: params.get('price') ?? '',
    features: params.getAll('feature'),
    sort: params.get('sort') ?? 'popular',
  }), [params]);
  const found = useMemo(() => browsePhones(filters), [filters]);
  const spelling = found.length ? null : checkSpelling(filters.query).suggestion;
  const isFiltered = [...params.keys()].some((key) => key !== 'sort');

  const change = (key: string, value: string) => setParams((now) => {
    const next = new URLSearchParams(now);
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });
  const search = (value: string) => { setText(value); change('q', value); };
  const toggleFeature = (key: string) => setParams((now) => {
    const next = new URLSearchParams(now);
    const chosenFeatures = next.getAll('feature');
    next.delete('feature');
    (chosenFeatures.includes(key) ? chosenFeatures.filter((other) => other !== key) : [...chosenFeatures, key]).forEach((feature) => next.append('feature', feature));
    return next;
  }, { replace: true });
  const reset = () => { setText(''); setParams({}, { replace: true }); };

  return (
    <div className="page py-8 sm:py-10">
      <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Find a phone and compare it</h1>
      <div className="mt-5 flex items-center rounded-md border border-input bg-card focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
        <Search aria-hidden className="ml-3 h-5 w-5 shrink-0 text-muted-foreground" />
        <input type="search" value={text} list={listId} onChange={(event) => search(event.target.value)} aria-label="Search phones"
          placeholder="Try: phones under $800" className="h-14 w-full bg-transparent px-3 text-lg outline-none placeholder:text-muted-foreground" />
        <datalist id={listId}>{getAutocompleteSuggestions(text).map((item) => <option key={item} value={item} />)}</datalist>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 text-sm">
        <span className="text-muted-foreground">Popular:</span>
        {popularSearches.map((item) => <button key={item} type="button" onClick={() => search(item)} className="min-h-9 text-primary underline underline-offset-4">{item}</button>)}
      </p>

      <div className="mt-6 flex flex-wrap items-end gap-3 border-t pt-5">
        <label className="grid gap-1 text-sm font-semibold">Brand
          <select className="field font-normal" value={filters.brand} onChange={(event) => change('brand', event.target.value)}>
            <option value="">All brands</option>{brands.map((brand) => <option key={brand}>{brand}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Price
          <select className="field font-normal" value={filters.price} onChange={(event) => change('price', event.target.value)}>
            <option value="">Any price</option>{Object.entries(PRICES).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Sort by
          <select className="field font-normal" value={filters.sort} onChange={(event) => change('sort', event.target.value)}>
            {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="mb-1 text-sm font-semibold">Must have</legend>
          {Object.entries(FEATURES).map(([key, { label }]) => {
            const on = filters.features.includes(key);
            return <button key={key} type="button" aria-pressed={on} onClick={() => toggleFeature(key)} className={`h-11 rounded-md border px-3 text-sm ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card'}`}>{label}</button>;
          })}
        </fieldset>
      </div>

      <div className="mt-6 flex min-h-11 flex-wrap items-center gap-4">
        <p aria-live="polite" className="font-semibold">{found.length} {found.length === 1 ? 'phone' : 'phones'}</p>
        {isFiltered && <button type="button" onClick={reset} className="min-h-11 text-primary underline underline-offset-4">Clear filters</button>}
      </div>

      {found.length === 0 ? (
        <div className="mt-2 rounded-md border bg-card p-6">
          <p className="text-lg font-semibold">No phone matches.</p>
          {spelling
            ? <p className="mt-2">Did you mean <button type="button" onClick={() => search(spelling)} className="min-h-11 font-semibold text-primary underline underline-offset-4">{spelling}</button>?</p>
            : <p className="mt-2 text-muted-foreground">Remove a filter or try another word.</p>}
        </div>
      ) : (
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
          {found.map((phone, index) => {
            const on = chosen.includes(phone.id);
            return (
              <li key={phone.id} className="flex flex-col">
                <Link to={`/phone/${phone.id}`} className="group flex flex-col">
                  <PhonePicture phone={phone} className="w-full" eager={index < 4} />
                  <span className="mt-3 text-sm text-muted-foreground">{phone.brand}</span>
                  <span className="text-lg font-bold leading-snug group-hover:underline">{phone.model}</span>
                </Link>
                <span className="text-lg">{showPrice(phone)}</span>
                <span className="mt-1 text-sm text-muted-foreground">{phone.specs.battery}, {phone.specs.display.split(' ')[0].replace('-inch', '"')} screen</span>
                <button type="button" aria-pressed={on} aria-label={`Compare ${phone.brand} ${phone.model}`} onClick={() => toggle(phone.id)} className={`mt-3 w-full ${on ? 'button-main' : 'button-plain'}`}>
                  {on ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{on ? 'Chosen' : 'Compare'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default PhonesPage;
