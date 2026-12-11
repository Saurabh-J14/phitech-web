import { pick } from '@/core/api/normalize';
import { assetUrl } from '@/config/env';

export const consumerFields = {
  number: (c) => String(pick(c, 'consumerNumber') ?? ''),
  meter: (c) => pick(c, 'meterNumber') ?? '',
  mobile: (c) => String(pick(c, 'mobileNo') ?? ''),
  dtName: (c) => pick(c, 'dtC_Name', 'dtcName') ?? '',
  dtCode: (c) => String(pick(c, 'dtC_Code', 'dtcCode') ?? ''),
  feederId: (c) => pick(c, 'feederId', 'feederID') ?? '',
  feederName: (c) => pick(c, 'feeder_Name') ?? '',
  substation: (c) => pick(c, 'substation_Name') ?? '',
  phase: (c) => String(pick(c, 'phaseDesignation', 'phase') ?? ''),
  voltage: (c) => String(pick(c, 'voltage') ?? ''),
  load: (c) => String(pick(c, 'sanctionedLoad') ?? ''),
  status: (c) => pick(c, 'consumerStatus') ?? '',
  createdOn: (c) => pick(c, 'createdOn') ?? '',
  latitude: (c) => pick(c, 'latitude') ?? '',
  longitude: (c) => pick(c, 'longitude') ?? '',
  location: (c) => pick(c, 'location') ?? '',
  image: (c) => assetUrl(pick(c, 'imageUrl')),
  zone: (c) => pick(c, 'zone_Name') ?? '',
  region: (c) => pick(c, 'region_Name') ?? '',
  circle: (c) => pick(c, 'circle_Name') ?? '',
  division: (c) => pick(c, 'division_Name') ?? '',
};

export const isCompleted = (c) => /^(yes|true|1|completed?)$/i.test(String(consumerFields.status(c)));

export const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return isNaN(d) ? String(value) : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
