const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

const parseDateString = (dateValue: string) => {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateValue)
  if (!dateOnlyMatch) {
    const fallback = new Date(dateValue)
    return Number.isNaN(fallback.getTime()) ? null : fallback
  }

  const year = Number(dateOnlyMatch[1])
  const month = Number(dateOnlyMatch[2])
  const day = Number(dateOnlyMatch[3])
  const parsed = new Date(year, month - 1, day)

  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export const formatDisplayDate = (dateValue: string) => {
  const parsed = parseDateString(dateValue)
  if (!parsed) return dateValue
  return dateFormatter.format(parsed)
}

export const formatDisplayTime = (timeValue: string) => {
  const timeMatch = /^(\d{1,2}):(\d{2})/.exec(timeValue)
  if (!timeMatch) return timeValue

  const hours = Number(timeMatch[1])
  const minutes = Number(timeMatch[2])
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeValue

  const parsed = new Date(2000, 0, 1, hours, minutes)
  return timeFormatter.format(parsed)
}

export const formatEventTimeRange = (startTime: string, endTime: string) => {
  return `${formatDisplayTime(startTime)} - ${formatDisplayTime(endTime)}`
}

export const formatDisplayAddress = (address: string) => {
  let cleaned = address
    .replace(/,\s*\d{5}(?:-\d{4})?$/i, '')
    .replace(/\s+[A-Z]{2}\s+\d{5}(?:-\d{4})?$/i, '')
    .replace(/\s+[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i, '')
    .trim()

  cleaned = cleaned.replace(/[\s,]+$/, '').trim()
  return cleaned || address
}
