import dayjs from 'dayjs';

/** Today as YYYY-MM-DD for native `<input type="date" max=...>`. */
export function todayDateInputValue() {
  return dayjs().format('YYYY-MM-DD');
}

/** True when empty/missing, or a real calendar date on/before today. */
export function isDobNotInFuture(value) {
  if (value == null || value === '') return true;
  const parsed = dayjs(value);
  if (!parsed.isValid()) return false;
  return !parsed.isAfter(dayjs(), 'day');
}

export const DOB_FUTURE_MESSAGE = 'Date of birth cannot be in the future';
