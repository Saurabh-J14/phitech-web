import { Building, Gauge, MapPin, Network, Phone, Zap } from 'lucide-react';
import { consumerFields as f, formatDate, isCompleted } from '../consumerFields';
import PhaseBadge from './PhaseBadge';
import StatusBadge from './StatusBadge';

function Field({ label, children, mono }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium uppercase tracking-wider text-ink-400">{label}</dt>
      <dd className={`mt-1 truncate text-sm text-ink-100 ${mono ? 'font-mono' : ''}`}>{children || '—'}</dd>
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-ink-850/50 p-4">
      <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-300">
        <Icon className="h-3.5 w-3.5 text-brand-400" /> {title}
      </p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4">{children}</dl>
    </div>
  );
}

export default function ConsumerProfile({ consumer }) {
  const lat = f.latitude(consumer);
  const lng = f.longitude(consumer);
  const image = f.image(consumer);

  return (
    <div className="space-y-4">
      <div className="panel relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-400">Consumer Number</p>
            <p className="mt-1 font-mono text-2xl text-white">{f.number(consumer)}</p>
            <p className="mt-1 text-xs text-ink-400">Last updated {formatDate(f.createdOn(consumer))}</p>
          </div>
          <div className="flex items-center gap-2">
            <PhaseBadge phase={f.phase(consumer)} />
            <StatusBadge completed={isCompleted(consumer) || !!image} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Section icon={Gauge} title="Connection">
          <Field label="Meter Number" mono>{f.meter(consumer)}</Field>
          <Field label="Phase">{f.phase(consumer)}</Field>
          <Field label="Voltage">{f.voltage(consumer) && `${f.voltage(consumer)} V`}</Field>
          <Field label="Sanctioned Load">{f.load(consumer) && `${Number(f.load(consumer))} kW`}</Field>
          <Field label="Mobile">
            {f.mobile(consumer) && (
              <a href={`tel:${f.mobile(consumer)}`} className="inline-flex items-center gap-1 hover:text-brand-400">
                <Phone className="h-3 w-3" /> {f.mobile(consumer)}
              </a>
            )}
          </Field>
        </Section>

        <Section icon={Network} title="Network">
          <Field label="Substation">{f.substation(consumer)}</Field>
          <Field label="Feeder ID" mono>{f.feederId(consumer)}</Field>
          <Field label="Feeder Name">{f.feederName(consumer)}</Field>
          <Field label="DT Name">{f.dtName(consumer)}</Field>
          <Field label="DT Code" mono>{f.dtCode(consumer)}</Field>
        </Section>

        <Section icon={Building} title="Organisation">
          <Field label="Zone">{f.zone(consumer)}</Field>
          <Field label="Region">{f.region(consumer)}</Field>
          <Field label="Circle">{f.circle(consumer)}</Field>
          <Field label="Division">{f.division(consumer)}</Field>
        </Section>

        <Section icon={MapPin} title="Survey location">
          <Field label="Latitude" mono>{lat}</Field>
          <Field label="Longitude" mono>{lng}</Field>
          <div className="col-span-2">
            <Field label="Location">{f.location(consumer)}</Field>
          </div>
          {lat && lng && (
            <a
              className="col-span-2 inline-flex items-center gap-1.5 text-xs text-brand-400 hover:underline"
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
        <div className="panel p-4">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-300">
            <Zap className="h-3.5 w-3.5 text-brand-400" /> Meter photo
          </p>
          <a href={image} target="_blank" rel="noreferrer">
            <img src={image} alt="Meter" className="max-h-80 w-full rounded-lg border border-white/[0.06] object-contain bg-ink-950" />
          </a>
        </div>
      )}
    </div>
  );
}
