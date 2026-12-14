import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import toast from 'react-hot-toast';
import { Camera, Crosshair, Loader2, Save, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { PHASES } from '@/core/api/requestBodies';
import { useAuthStore } from '@/core/auth/authStore';
import NetworkPicker from '@/features/network/components/NetworkPicker';
import { useUpdateConsumer } from '../hooks/useConsumers';
import { consumerFields as f } from '../consumerFields';
import { phaseGroup } from './PhaseBadge';
import { compressImage, formatBytes } from '@/utils/compressImage';

const PHASE_COLORS = { A: 'peer-checked:border-red-400/60 peer-checked:bg-red-500/15 peer-checked:text-red-200', B: 'peer-checked:border-yellow-300/60 peer-checked:bg-yellow-400/15 peer-checked:text-yellow-100', C: 'peer-checked:border-blue-400/60 peer-checked:bg-blue-500/15 peer-checked:text-blue-200' };

const initialState = (c, dtFromList) => ({
  net: { substation: f.substation(c), feederId: f.feederId(c), dtName: dtFromList || f.dtName(c) },
  MeterNumber: f.meter(c),
  PhaseDesignation: f.phase(c).toUpperCase(),
  Voltage: f.voltage(c),
  SanctionedLoad: f.load(c),
  MobileNo: f.mobile(c),
  DTCCode: f.dtCode(c),
  Latitude: f.latitude(c),
  Longitude: f.longitude(c),
  Location: f.location(c),
});

export default function ConsumerUpdateForm({ consumer, dtFromList, onDone }) {
  const user = useAuthStore((s) => s.user);
  const number = f.number(consumer);
  const update = useUpdateConsumer(number);
  const [form, setForm] = useState(() => initialState(consumer, dtFromList));
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [photoInfo, setPhotoInfo] = useState(null);
  const [preparing, setPreparing] = useState(false);
  const pickId = useRef(0);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!image) return setPreview(null);
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  // Shrink camera photos before upload so they send quickly on mobile data.
  const pickPhoto = async (e) => {
    const picked = e.target.files?.[0] ?? null;
    e.target.value = ''; // allow picking the same photo again
    if (!picked) return;
    const id = ++pickId.current;
    setPreparing(true);
    const result = await compressImage(picked);
    if (id !== pickId.current) return; // a newer photo was picked meanwhile
    setImage(result.file);
    setPhotoInfo({ size: result.file.size, original: result.originalBytes, compressed: result.compressed });
    setPreparing(false);
  };

  const removePhoto = () => {
    pickId.current += 1;
    setImage(null);
    setPhotoInfo(null);
    setPreparing(false);
  };

  const set = (key) => (e) => setForm((s) => ({ ...s, [key]: e.target.value }));

  const locate = () => {
    // Browsers only share location on https:// (or localhost); on plain http they refuse with a cryptic error.
    if (!window.isSecureContext) {
      return toast.error('Location needs a secure (https) connection. Type the latitude and longitude for now, or open the site over https.', { duration: 6000 });
    }
    if (!navigator.geolocation) return toast.error('Location is not available in this browser');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm((s) => ({ ...s, Latitude: coords.latitude.toFixed(7), Longitude: coords.longitude.toFixed(7) }));
        setLocating(false);
      },
      (err) => {
        const messages = {
          1: 'Location permission was blocked. Allow location for this site in the browser settings.',
          2: 'Your location could not be found. Check that location is turned on.',
          3: 'Getting your location took too long. Please try again.',
        };
        toast.error(messages[err.code] || 'Could not get location');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  const submit = (e) => {
    e.preventDefault();
    if (!PHASES.includes(form.PhaseDesignation)) return toast.error('Select a valid phase');
    if (!form.MeterNumber.trim()) return toast.error('Meter number is required');
    if (!form.net.feederId || !form.net.dtName) return toast.error('Select substation, feeder and DT');
    if (preparing) return toast.error('Photo is still being prepared, please wait a moment');

    const fields = {
      MeterNumber: form.MeterNumber.trim(),
      FeederId: form.net.feederId,
      Feeder_Name: f.feederName(consumer) || form.net.feederId,
      Substation_Name: form.net.substation,
      PhaseDesignation: form.PhaseDesignation,
      Voltage: form.Voltage,
      DTCName: form.net.dtName,
      DTCCode: form.DTCCode,
      Latitude: form.Latitude,
      Longitude: form.Longitude,
      Location: form.Location,
      UserID: user?.id ?? '',
      SanctionedLoad: form.SanctionedLoad,
      MobileNo: form.MobileNo,
      CreatedOn: new Date().toISOString(),
    };

    update.mutate(
      { fields, image },
      {
        onSuccess: ({ message }) => {
          toast.success(message || 'Consumer updated');
          onDone?.();
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <section>
        <p className="label">Network mapping</p>
        <NetworkPicker value={form.net} onChange={(net) => setForm((s) => ({ ...s, net }))} withDt />
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Meter Number</span>
          <input className="field font-mono" autoCapitalize="characters" autoCorrect="off" spellCheck={false} value={form.MeterNumber} onChange={set('MeterNumber')} />
        </label>
        <label className="block">
          <span className="label">Mobile No.</span>
          <input className="field" type="tel" inputMode="tel" autoComplete="off" value={form.MobileNo} onChange={set('MobileNo')} />
        </label>
        <label className="block">
          <span className="label">Voltage (V)</span>
          <input className="field" inputMode="numeric" value={form.Voltage} onChange={set('Voltage')} />
        </label>
        <label className="block">
          <span className="label">Sanctioned Load (kW)</span>
          <input className="field" inputMode="decimal" value={form.SanctionedLoad} onChange={set('SanctionedLoad')} />
        </label>
        <label className="block">
          <span className="label">DT Code</span>
          <input className="field font-mono" autoCapitalize="characters" autoCorrect="off" spellCheck={false} value={form.DTCCode} onChange={set('DTCCode')} />
        </label>
      </section>

      <section>
        <p className="label">Phase</p>
        <div className="flex flex-wrap gap-2">
          {PHASES.map((p) => (
            <label key={p} className="cursor-pointer">
              <input type="radio" name="phase" value={p} checked={form.PhaseDesignation === p} onChange={set('PhaseDesignation')} className="peer sr-only" />
              <span
                className={clsx(
                  'inline-flex h-10 min-w-12 items-center justify-center rounded-lg border border-line/[0.08] bg-ink-850 px-3 font-mono text-sm text-ink-300 transition hover:border-line/20',
                  PHASE_COLORS[phaseGroup(p)],
                )}
              >
                {p}
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="label mb-0">Location</p>
          <Button type="button" variant="ghost" size="sm" className="h-9" icon={Crosshair} loading={locating} onClick={locate}>
            Use my location
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input className="field font-mono" placeholder="Latitude" aria-label="Latitude" autoComplete="off" value={form.Latitude} onChange={set('Latitude')} />
          <input className="field font-mono" placeholder="Longitude" aria-label="Longitude" autoComplete="off" value={form.Longitude} onChange={set('Longitude')} />
        </div>
        <input className="field" placeholder="Address / landmark" aria-label="Address or landmark" value={form.Location} onChange={set('Location')} />
      </section>

      <section>
        <p className="label">Meter photo</p>
        {preparing ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-line/10 bg-ink-850/50 px-4 py-6 text-sm text-ink-300" role="status">
            <Loader2 className="h-4 w-4 animate-spin text-brand-400" /> Preparing photo…
          </div>
        ) : preview ? (
          <div className="relative overflow-hidden rounded-xl border border-line/[0.08]">
            <img src={preview} alt="Selected" className="max-h-64 w-full bg-ink-950 object-contain" />
            <button type="button" onClick={removePhoto} className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-lg bg-black/60 text-white hover:bg-black/80" aria-label="Remove photo">
              <X className="h-4 w-4" />
            </button>
            {photoInfo && (
              <p className="border-t border-line/[0.06] bg-ink-850/60 px-3 py-2 text-xs text-ink-400">
                Ready to upload: <span className="font-medium text-ink-100">{formatBytes(photoInfo.size)}</span>
                {photoInfo.compressed && <> (was {formatBytes(photoInfo.original)})</>}
              </p>
            )}
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line/10 bg-ink-850/50 px-4 py-6 text-center transition hover:border-brand-500/40 hover:bg-brand-500/[0.03]">
            <Camera className="h-6 w-6 text-ink-400" />
            <span className="text-sm text-ink-300">Take or upload a photo</span>
            <span className="text-xs text-ink-400">JPG or PNG</span>
            <input type="file" accept="image/*" capture="environment" className="hidden" onChange={pickPhoto} />
          </label>
        )}
      </section>

      {/* In the pop-up the buttons stay pinned to the bottom while the form scrolls. */}
      <div
        className={clsx(
          'grid grid-cols-2 gap-2 border-t border-line/[0.06] sm:flex sm:justify-end',
          onDone ? 'sticky -bottom-3 z-10 -mx-3 -mb-3 bg-ink-900 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-bottom-4 sm:-mx-4 sm:-mb-4 sm:px-4 sm:pb-4' : 'pt-4',
        )}
      >
        {onDone && (
          <Button type="button" variant="secondary" className="justify-center" onClick={onDone}>
            Cancel
          </Button>
        )}
        <Button type="submit" icon={Save} className={clsx('justify-center', !onDone && 'col-span-2')} loading={update.isPending} disabled={preparing}>
          Update consumer
        </Button>
      </div>
    </form>
  );
}
