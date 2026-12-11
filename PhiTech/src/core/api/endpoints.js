export const ENDPOINTS = {
  auth: {
    login: '/api/Consumer/Login',
  },
  network: {
    substations: '/api/Consumer/GetAllSubstation',
    feedersBySubstation: '/api/Consumer/GetFeederIDBySubstationName',
    dtsByFeeder: '/api/Consumer/GetDTCNAMEByFeederID',
    createDt: '/api/Consumer/CreateNewDT',
    deleteDt: '/api/Consumer/DeleteDTCNAME',
  },
  consumer: {
    listByFeeder: '/api/Consumer/GetConsumerListByFeederID',
    byNumber: '/api/Consumer/GetConsumerDataByConsumerNumber',
    update: '/api/Consumer/EditConsumerDetails',
  },
  stats: {
    completed: '/api/Consumer/GetCompletedCount',
    total: '/api/Consumer/TotalConsumer',
    pending: '/api/Consumer/PendingTotalConsumer',
  },
};
