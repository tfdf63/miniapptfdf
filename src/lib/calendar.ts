import type { CalendarEvent, DateOption, ParkEvent } from '@/types/calendar'

export function dateOptions(event: CalendarEvent): DateOption[] {
	return event.category === 'h3' ? event.options : [event]
}

export function occursInMonth(event: CalendarEvent, month: number) {
	return dateOptions(event).some(({ start, end }) =>
		Number(start.slice(5, 7)) <= month && month <= Number(end.slice(5, 7)),
	)
}

const dayMonth = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', timeZone: 'UTC' })

export function parkTitle(event: ParkEvent) {
	return event.stage ? event.name + ' · Этап ' + event.stage : event.name
}

export function parkDates(event: ParkEvent) {
	const options = event.options
	const sameMonth = options.every(({ start, end }) =>
		start.slice(0, 7) === options[0].start.slice(0, 7) && end.slice(0, 7) === start.slice(0, 7),
	)
	return options.map(({ start, end }, index) => {
		const first = new Date(start)
		const last = new Date(end)
		const until = sameMonth && index < options.length - 1 ? last.getUTCDate() : dayMonth.format(last)
		if (start === end) return until
		const from = start.slice(0, 7) === end.slice(0, 7) ? first.getUTCDate() : dayMonth.format(first)
		return from + '–' + until
	}).join(' или ')
}
