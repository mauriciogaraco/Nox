export const parseDate = (dateStr?: string) => {
  if (!dateStr) return new Date(0);
  const parts = dateStr.replace('Published ', '');
  return new Date(parts);
};

export const parseMoney = (money: unknown) => {
  if (typeof money === 'number') return money;
  if (!money) return 0;
  return parseFloat(String(money).replace(/[^0-9.]/g, '')) || 0;
};

export type OrderBy =
  | 'Newest'
  | 'Oldest'
  | 'Best Selling'
  | 'Worst Selling'
  | 'API Order';
