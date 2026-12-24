import type { Phone } from '@/utils/mockData';

const WIDTH = 46;

const Lens = ({ x, y, r = 4.4 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#0c0f12" />
    <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.28} fill="#7f94ab" />
  </>
);

const Camera = ({ kind }: { kind: NonNullable<Phone['look']>['camera'] }) => {
  const plate = { fill: '#000', fillOpacity: 0.22 };
  switch (kind) {
    case 'square':
      return <><rect x="4" y="4" width="22" height="23" rx="6" {...plate} /><Lens x={10} y={10} /><Lens x={10} y={21} /><Lens x={20} y={15.5} /></>;
    case 'column':
      return <><Lens x={10} y={10} /><Lens x={10} y={21} /><Lens x={10} y={32} /><Lens x={20} y={15.5} r={2.8} /></>;
    case 'bar':
      return <><rect x="0" y="12" width={WIDTH} height="13" {...plate} /><Lens x={11} y={18.5} /><Lens x={21} y={18.5} /><Lens x={31} y={18.5} /></>;
    case 'circle':
      return <><circle cx="23" cy="22" r="17" {...plate} /><Lens x={16.5} y={15.5} /><Lens x={29.5} y={15.5} /><Lens x={16.5} y={28.5} /><Lens x={29.5} y={28.5} /></>;
    case 'corner-circle':
      return <><circle cx="17" cy="19" r="13.5" {...plate} /><Lens x={12} y={14} r={3.8} /><Lens x={22} y={14} r={3.8} /><Lens x={12} y={24} r={3.8} /></>;
    case 'lights':
      return (
        <>
          <Lens x={10} y={10} /><Lens x={10} y={21} />
          <g fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round">
            <path d="M20 6 a10 10 0 0 1 0 19" /><circle cx="23" cy="50" r="12" /><path d="M23 74 v8" />
          </g>
        </>
      );
  }
};

/** A photo in a 4 by 5 frame, or a drawing when there is no free photo of the phone. */
const PhonePicture = ({ phone, className = '', eager }: { phone: Phone; className?: string; eager?: boolean }) => {
  const name = `${phone.brand} ${phone.model}`;
  const frame = `block aspect-[4/5] overflow-hidden rounded-md bg-[#eceff1] ${className}`;
  if (phone.photo) {
    return <img src={`/phones/${phone.id}.webp`} alt={name} loading={eager ? 'eager' : 'lazy'} className={`${frame} object-cover`} />;
  }
  const { body, corner, camera } = phone.look!;
  return (
    <svg viewBox="-24 -8 94 117.5" className={frame} role="img" aria-label={`Drawing of the ${name}`}>
      <rect width={WIDTH} height="100" rx={WIDTH * corner} fill={body} stroke="#000" strokeOpacity="0.35" strokeWidth="0.8" />
      <Camera kind={camera} />
    </svg>
  );
};

export default PhonePicture;
