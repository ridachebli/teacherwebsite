/** Calendar days as "YYYY-MM-DD" strings, free of timezone surprises. */
const DAY = 86_400_000
const parse = (day: string) => new Date(`${day}T00:00:00Z`)

export const addDays = (day: string, n: number) => new Date(parse(day).getTime() + n * DAY).toISOString().slice(0, 10)

/** Monday of the week that holds this day. */
export const mondayOf = (day: string) => addDays(day, -((parse(day).getUTCDay() + 6) % 7))

/** Today on the clock of that timezone. */
export const todayIn = (timeZone: string) => new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date())

export const formatDay = (day: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(parse(day))

export const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
export const toTime = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
