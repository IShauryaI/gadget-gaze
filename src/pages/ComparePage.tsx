import { useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import PhonePicture from '@/components/PhoneDrawing';
import { useCompare } from '@/hooks/use-compare';
import { getPhoneById, phones, type Phone } from '@/utils/mockData';
import { comparePhones, extractBatteryCapacity, extractMainCameraMp, extractRamSize } from '@/utils/searchUtils';

const ROWS: { key: string; label: string; note: string; size?: (phone: Phone) => number }[] = [
  { key: 'price', label: 'Price', note: 'Lower is better', size: (phone) => phone.price },
  { key: 'battery', label: 'Battery', note: 'Bigger is better', size: (phone) => extractBatteryCapacity(phone.specs.battery) },
  { key: 'camera', label: 'Camera', note: 'More megapixels on the main camera', size: (phone) => extractMainCameraMp(phone.specs.camera) },
  { key: 'ram', label: 'Memory', note: 'More is better', size: (phone) => extractRamSize(phone.specs.ram) },
  { key: 'display', label: 'Screen', note: 'Faster screen, then size' },
  { key: 'processor', label: 'Chip', note: 'Ranked only within one family' },
];

const ComparePage = () => {
  const [params, setParams] = useSearchParams();
  const { chosen } = useCompare();
  const first = getPhoneById(params.get('phone1') ?? '') ?? getPhoneById(chosen[0] ?? '') ?? phones[0];
  const second = getPhoneById(params.get('phone2') ?? '') ?? getPhoneById(chosen[1] ?? '') ?? phones.find((phone) => phone.id !== first.id)!;
  const pair = [first, second];
  const { comparison } = comparePhones(first.id, second.id);
  const wins = pair.map((_, side) => ROWS.filter(({ key }) => comparison[key].winner === side + 1).length);
  const result = wins[0] === wins[1] ? `Each wins ${wins[0]} of ${ROWS.length}` : `${(wins[0] > wins[1] ? first : second).model} wins ${Math.max(...wins)} of ${ROWS.length}`;

  const choose = (side: number, id: string) => {
    const next = pair.map((phone) => phone.id);
    if (next[1 - side] === id) next[1 - side] = next[side]; // Choosing the other phone swaps them
    next[side] = id;
    setParams({ phone1: next[0], phone2: next[1] }, { replace: true });
  };

  return (
    <div className="page max-w-4xl py-8 sm:py-10">
      <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Compare two phones</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-8">
        {pair.map((phone, side) => (
          <div key={side}>
            <PhonePicture phone={phone} className="mx-auto w-full max-w-72" eager />
            <select aria-label={side ? 'Second phone' : 'First phone'} value={phone.id} onChange={(event) => choose(side, event.target.value)} className="field mt-4 w-full font-semibold">
              {phones.map(({ id, brand, model }) => <option key={id} value={id}>{brand} {model}</option>)}
            </select>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mt-6 text-xl font-bold">{result}</p>
      {pair.map((phone) => phone.priceNote && <p key={phone.id} className="mt-1 text-sm text-muted-foreground">{phone.model}: {phone.priceNote}</p>)}

      <dl className="mt-2 divide-y border-y">
        {ROWS.map(({ key, label, note, size }) => {
          const { value1, value2, winner } = comparison[key];
          const largest = size ? Math.max(size(first), size(second)) : 0;
          return (
            <div key={key} className="py-4">
              <dt className="flex flex-wrap items-baseline gap-x-3"><span className="font-bold">{label}</span><span className="text-sm text-muted-foreground">{winner ? note : `${note}. A tie`}</span></dt>
              <dd className="mt-2 grid grid-cols-2 gap-4 sm:gap-8">
                {[value1, value2].map((value, side) => {
                  const won = winner === side + 1;
                  return (
                    <div key={side}>
                      {size && <span aria-hidden className="mb-2 block h-3 bg-muted"><span className={`block h-full ${won ? 'bg-primary' : 'bg-muted-foreground/60'}`} style={{ width: `${(size(pair[side]) / largest) * 100}%` }} /></span>}
                      <span className={`flex gap-1.5 text-sm sm:text-base ${won ? 'font-bold' : ''}`}>{won && <Check aria-label="Winner:" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />}{value}</span>
                    </div>
                  );
                })}
              </dd>
            </div>
          );
        })}
        <div className="py-4">
          <dt className="font-bold">Features</dt>
          <dd className="mt-2 grid grid-cols-2 gap-4 sm:gap-8">{pair.map((phone, side) => <ul key={side} className="space-y-1 text-sm sm:text-base">{phone.specs.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>)}</dd>
        </div>
      </dl>
    </div>
  );
};

export default ComparePage;
