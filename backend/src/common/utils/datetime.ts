export function combineLocalDateAndTime(date: Date, time: Date, mode: 'local' | 'utc' = 'local'): Date {
  if (mode === 'utc') {
    return new Date(Date.UTC(
      date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(),
      time.getUTCHours(), time.getUTCMinutes(), time.getUTCSeconds(), 0
    ));
  }
  return new Date(
    date.getFullYear(), date.getMonth(), date.getDate(),
    time.getHours(), time.getMinutes(), time.getSeconds(), 0
  );
}