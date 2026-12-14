import { Building, Gauge, MapPin, Network, Phone, Zap } from 'lucide-react';
import { consumerFields as f, formatDate, isCompleted } from '../consumerFields';
import PhaseBadge from './PhaseBadge';
import StatusBadge from './StatusBadge';

function Field({ label, children, mono }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium uppercase tracking-wider text-ink-400">{label}</dt>
      <dd className={`mt-0.5 text-sm text-ink-100 [overflow-wrap:anywhere] ${mono ? 'font-mono' : ''}`}>{children || '—'}</dd>
    </div>
  );
}

// Adds the unit to plain numbers; anything else is shown exactly as the API sent it (never "NaN").
function withUnit(value, unit) {
  const v = String(value ?? '').trim();
  if (!v) return '';
  return Number.isFinite(Number(v)) ? `${Number(v)} ${unit}` : v;
}

function Section({ icon: Icon, title, nested, children }) {
  return (
    <div className={nested ? 'surface px-3.5 py-3' : 'panel px-4 py-3.5'}>
      <p className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-300">
        <Icon className="h-3.5 w-3.5 text-brand-400" /> {title}
      </p>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 min-[380px]:grid-cols-2">{children}</dl>
    </div>
  );
}

// nested: shown inside a pop-up, so blocks are flat instead of raised cards.
export default function ConsumerProfile({ consumer, nested = false }) {
  const lat = f.latitude(consumer);
  const lng = f.longitude(consumer);
  const image = f.image(consumer);

  return (
    <div className="space-y-3">
      <div className={`${nested ? 'surface' : 'panel'} relative overflow-hidden px-4 py-2.5`}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-400">Consumer Number</p>
            <p className="break-all font-mono text-lg leading-snug text-ink-50 sm:text-xl">{f.number(consumer)}</p>
            <p className="text-xs text-ink-400">Last updated {formatDate(f.createdOn(consumer))}</p>
          </div>
          <div className="flex items-center gap-2">
            <PhaseBadge phase={f.phase(consumer)} />
            <StatusBadge completed={isCompleted(consumer) || !!image} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Section nested={nested} icon={Gauge} title="Connection">
          <Field label="Meter Number" mono>{f.meter(consumer)}</Field>
          <Field label="Phase">{f.phase(consumer)}</Field>
          <Field label="Voltage">{withUnit(f.voltage(consumer), 'V')}</Field>
          <Field label="Sanctioned Load">{withUnit(f.load(consumer), 'kW')}</Field>
          <Field label="Mobile">
            {f.mobile(consumer) && (
              <a href={`tel:${f.mobile(consumer)}`} className="-my-2.5 inline-flex min-h-10 items-center gap-1 hover:text-brand-400">
                <Phone className="h-3 w-3" /> {f.mobile(consumer)}
              </a>
            )}
          </Field>
        </Section>

        <Section nested={nested} icon={Network} title="Network">
          <Field label="Substation">{f.substation(consumer)}</Field>
          <Field label="Feeder ID" mono>{f.feederId(consumer)}</Field>
          <Field label="Feeder Name">{f.feederName(consumer)}</Field>
          <Field label="DT Name">{f.dtName(consumer)}</Field>
          <Field label="DT Code" mono>{f.dtCode(consumer)}</Field>
        </Section>

        <Section nested={nested} icon={Building} title="Organisation">
          <Field label="Zone">{f.zone(consumer)}</Field>
          <Field label="Region">{f.region(consumer)}</Field>
          <Field label="Circle">{f.circle(consumer)}</Field>
          <Field label="Division">{f.division(consumer)}</Field>
        </Section>

        <Section nested={nested} icon={MapPin} title="Survey location">
          <Field label="Latitude" mono>{lat}</Field>
          <Field label="Longitude" mono>{lng}</Field>
          <div className="col-span-2">
            <Field label="Location">{f.location(consumer)}</Field>
          </div>
          {lat && lng && (
            <a
              className="col-span-2 -my-1 inline-flex min-h-10 w-fit items-center gap-1.5 text-xs font-medium text-brand-400 hover:underline"
              href={`https://www.google.com/maps?q=${lat},${lng}`}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin className="h-3.5 w-3.5" /> Open in Google Maps
            </a>
          )}
        </Section>
      </div>

      {image && (
        <div className={nested ? 'surface px-3.5 py-3' : 'panel px-4 py-3.5'}>
          <p className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-300">
            <Zap className="h-3.5 w-3.5 text-brand-400" /> Meter photo
          </p>
          <a href={image} target="_blank" rel="noreferrer">
            <img src={image} alt="Meter" className="max-h-80 w-full rounded-lg border border-line/[0.06] object-contain bg-ink-950" />
          </a>
        </div>
      )}
    </div>
  );
}
