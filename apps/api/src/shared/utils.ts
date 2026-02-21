export const nextMonth = (date: string) => {
  const [year, month] = date.split('-').map(Number);
  return new Date(year, month, 1);
};
