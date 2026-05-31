export const nextMonth = (date: string) => {
  const [year, month] = date.split('-').map(Number);
  return new Date(year, month, 1);
};

export const monthRangeUTC = (month: string) => {
  const [year, monthIndex] = month.split('-').map(Number);
  return {
    gte: new Date(Date.UTC(year, monthIndex - 1, 1)),
    lt: new Date(Date.UTC(year, monthIndex, 1)),
  };
};
