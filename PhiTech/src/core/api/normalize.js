export const toList = (resData) => (Array.isArray(resData) ? resData : Array.isArray(resData?.data) ? resData.data : []);

export const toCountedList = (resData) => {
  const items = toList(resData);
  return { items, total: typeof resData?.totalCount === 'number' ? resData.totalCount : items.length };
};

export function pick(record, ...names) {
  if (!record || typeof record !== 'object') return undefined;
  const keys = Object.keys(record);
  for (const name of names) {
    const match = keys.find((k) => k.toLowerCase() === name.toLowerCase());
    if (match !== undefined && record[match] !== null && record[match] !== '') return record[match];
  }
  return undefined;
}
