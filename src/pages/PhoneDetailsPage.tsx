import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Plus } from 'lucide-react';
import PhonePicture from '@/components/PhoneDrawing';
import { useCompare } from '@/hooks/use-compare';
import NotFound from '@/pages/NotFound';
import { getPhoneById, phones, showPrice } from '@/utils/mockData';

const PhoneDetailsPage = () => {
  const phone = getPhoneById(useParams().id ?? '');
  const { chosen, toggle } = useCompare();
  if (!phone) return <NotFound />;

  const on = chosen.includes(phone.id);
  const { specs } = phone;
  const rows = [['Screen', specs.display], ['Chip', specs.processor], ['Memory', specs.ram], ['Storage', specs.storage.replaceAll('/', ', ')], ['Battery', specs.battery], ['Camera', specs.camera.replaceAll(' + ', ', ')], ['Released', String(phone.releaseYear)]];
  const similar = phones.filter(({ id }) => id !== phone.id).sort((a, b) => Math.abs(a.price - phone.price) - Math.abs(b.price - phone.price)).slice(0, 3);

  return (
    <div className="page max-w-5xl py-6 sm:py-8">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary"><ArrowLeft className="h-4 w-4" />All phones</Link>
      <div className="mt-2 grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <PhonePicture phone={phone} className="mx-auto w-full max-w-sm" eager />
        <div>
          <p className="text-muted-foreground">{phone.brand}</p>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{phone.model}</h1>
          <p className="mt-1 text-2xl">{showPrice(phone)}</p>
          {phone.priceNote && <p className="text-sm text-muted-foreground">{phone.priceNote}</p>}
          <button type="button" aria-pressed={on} onClick={() => toggle(phone.id)} className={`mt-4 ${on ? 'button-plain' : 'button-main'}`}>
            {on ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{on ? 'Chosen to compare' : 'Add to compare'}
          </button>
          <dl className="mt-6 divide-y border-y">
            {rows.map(([label, value]) => <div key={label} className="grid grid-cols-[6rem_1fr] gap-4 py-3"><dt className="font-semibold">{label}</dt><dd>{value}</dd></div>)}
            <div className="grid grid-cols-[6rem_1fr] gap-4 py-3"><dt className="font-semibold">Features</dt><dd>{specs.features.join(', ')}</dd></div>
          </dl>
        </div>
      </div>
      <h2 className="mt-12 text-xl font-bold">Close in price</h2>
      <ul className="mt-4 grid grid-cols-3 gap-4">
        {similar.map((other) => (
          <li key={other.id}>
            <Link to={`/compare?phone1=${phone.id}&phone2=${other.id}`} className="group block">
              <PhonePicture phone={other} className="w-full" />
              <span className="mt-2 block font-bold leading-snug group-hover:underline">{other.model}</span>
              <span className="block">{showPrice(other)}</span>
              <span className="block text-sm text-primary">Compare with this</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PhoneDetailsPage;
