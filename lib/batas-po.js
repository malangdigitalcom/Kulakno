export function sisaMs(batas, sekarang = Date.now()) {
  if (!batas) return null;
  const target = new Date(batas).getTime();
  if (Number.isNaN(target)) return null;
  return target - sekarang;
}
