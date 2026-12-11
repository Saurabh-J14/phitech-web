export const loginBody = ({ userId, password }) => ({
  userID: Number(userId),
  password,
});

export const feederIdBody = (substationName) => ({ SubstationName: substationName });

export const dtNameBody = (feederId) => ({ FeederID: feederId });

export const addDtNameBody = ({ dtcName, feederId, feederName, substationName }) => ({
  DTC_Name: dtcName,
  feederID: feederId,
  feeder_Name: feederName,
  substation_Name: substationName,
});

export const consumerListBody = (feederId) => ({ feederId });

export const consumerBody = (consumerNumber, dtcName = '') => ({
  Consumer_Number: consumerNumber,
  DTC_NAME: dtcName,
});

export const CONSUMER_UPDATE_FIELDS = [
  'MeterNumber',
  'FeederId',
  'Feeder_Name',
  'Substation_Name',
  'PhaseDesignation',
  'Voltage',
  'DTCName',
  'DTCCode',
  'Latitude',
  'Longitude',
  'Location',
  'UserID',
  'SanctionedLoad',
  'MobileNo',
  'CreatedOn',
];

export const PHASES = ['R', 'Y', 'B', 'RY', 'RB', 'YB', 'RYB'];
