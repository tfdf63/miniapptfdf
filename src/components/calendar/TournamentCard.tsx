import { GlassCard } from '@/components/ui/glass-card'
import type { CalendarEvent } from '@/types/calendar'
import { cn } from '@/lib/utils'
import { parkDates, parkTitle } from '@/lib/calendar'

const categoryStyles = [
	'text-emerald-800 bg-emerald-500/10 dark:text-emerald-300',
	'text-amber-800 bg-amber-400/15 dark:text-amber-300',
	'text-sky-800 bg-sky-400/15 dark:text-sky-300',
	'text-blue-800 bg-blue-500/15 dark:text-blue-400',
	'text-violet-800 bg-violet-500/15 dark:text-violet-300',
	'text-pink-800 bg-pink-500/15 dark:text-pink-300',
]

export function CategoryBadge({ category }: { category: number }) {
	return (
		<span className={cn(
			'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
			categoryStyles[category],
		)}>
			<span className="size-1.5 rounded-full bg-current" />
			{category} категория
		</span>
	)
}

const dayMonth = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const weekDay = new Intl.DateTimeFormat('ru', { weekday: 'short', timeZone: 'UTC' })

function Dates({ start, end, category }: CalendarEvent) {
	const football = category === 'akron'
	const first = new Date(start)
	const last = new Date(end)
	const spansMonths = first.getUTCMonth() !== last.getUTCMonth()
	const single = start === end
	const label = single ? dayMonth.format(first) : dayMonth.format(first) + ' – ' + dayMonth.format(last)
	return (
		<div className={cn('flex w-[76px] shrink-0 flex-col items-center justify-center gap-1 border-r sm:w-28',
			football ? 'border-white/25 bg-[#e30613]' : 'border-primary/20 bg-primary/5')}>
			<span className="sr-only">{label}</span>
			<div aria-hidden className={cn('text-center font-display font-semibold', football ? 'text-white' : 'text-sky-800 dark:text-primary')}>
				{spansMonths ? (
					<div className="text-xs leading-5 sm:text-sm">
						{dayMonth.format(first)}<br />– {dayMonth.format(last)}
					</div>
				) : (
					<>
						<div className="text-base tracking-tight sm:text-[22px]">
							{first.getUTCDate()}{!single && '–' + last.getUTCDate()}
						</div>
						<div className="mt-1 text-[10px] uppercase tracking-wider sm:text-xs">
							{dayMonth.format(first).split(' ')[1]}
						</div>
					</>
				)}
			</div>
			<span aria-hidden className={cn('mt-1 text-xs uppercase', football ? 'text-white' : 'text-muted-foreground')}>
				{weekDay.format(first)}{!single && ' – ' + weekDay.format(last)}
			</span>
		</div>
	)
}

export const akronColor = 'bg-[#b2061c] text-white'
export const parkColor = 'bg-green-800 text-white dark:bg-green-700'

export function ParkFlag() {
	return (
		<svg className="size-3.5 shrink-0" fill="currentColor" viewBox="0 0 16 16" aria-hidden>
			<path d="M2 1h1.6v.8C7-.8 10 5 14 2v7c-4 3-7-2.8-10.4-.2V15H2z" />
		</svg>
	)
}

export function MatchIcon({ home }: { home: boolean }) {
	return (
		<svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
			{home ? (
				<path d="M2 10.2 12 2l10 8.2V12h-2v9h-6v-7h-4v7H4v-9H2z" />
			) : (
				<path d="M22 2c-1.1-1.1-3-.2-4.3 1.1l-4.6 4.7L3 5.7.8 7.9l8.4 4.5-4.4 5-3-.3L.5 18.5l4.1 1.4 1.4 4.1 1.4-1.4-.3-3 5-4.4 4.5 8.4 2.2-2.2-2.1-10.1 4.3-5C22.3 5 23.1 3.1 22 2Z" />
			)}
		</svg>
	)
}

export function TournamentCard({ tournament }: { tournament: CalendarEvent }) {
	if (tournament.category === 'h3') {
		const { stage, name, city, venue, organizer, options } = tournament
		const pending = options.length > 1
		return (
			<article className={cn('flex h-full overflow-hidden rounded-2xl border border-green-500/60 shadow', parkColor)}>
				<div className="flex w-[76px] shrink-0 flex-col items-center justify-center gap-1 border-r border-white/20 bg-black/20 sm:w-28">
					<span className="text-[11px] font-bold uppercase tracking-widest">{stage ? 'Этап' : 'Парк'}</span>
					<span className="font-display text-2xl font-bold sm:text-3xl">{stage ?? 'H3'}</span>
				</div>
				<div className="flex min-w-0 flex-col items-start gap-2 p-4 sm:px-5">
					<div className="flex flex-wrap items-center gap-2 text-xs">
						<span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 font-bold text-green-900">
							<ParkFlag />H3 · {tournament.start.slice(0, 4)}
						</span>
						{pending && <span>{stage ? 'Дата уточняется' : 'Даты уточняются'}</span>}
					</div>
					<h3 aria-label={parkTitle(tournament)} className="text-sm font-semibold leading-snug sm:text-base">{name}</h3>
					<p className={cn('font-bold leading-tight text-green-100', pending && 'border-b border-dashed border-green-200/70 pb-1')}>
						{parkDates(tournament)}
					</p>
					<p className="text-sm">{city} · {venue}</p>
					<p className="text-xs text-green-100"><span className="sr-only">Организатор: </span>{organizer}</p>
				</div>
			</article>
		)
	}
	if (tournament.category === 'akron') {
		const { name, home, competition, time, city, venue } = tournament
		return (
			<article className={cn('flex h-full overflow-hidden rounded-2xl border border-[#e30613] shadow', akronColor)}>
				<Dates {...tournament} />
				<div className="flex min-w-0 flex-col items-start gap-2 p-4 sm:px-5 sm:py-[18px]">
					<div className="flex flex-wrap items-center gap-2 text-xs">
						<span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-bold text-[#b2061c]">
							<MatchIcon home={home} />
							{home ? 'Домашний матч' : 'Гостевой матч'}
						</span>
						<span>{competition}</span>
					</div>
					<h3 className="text-sm font-semibold leading-snug sm:text-base">{name}</h3>
					<p className="text-sm">{time} (СМР){city && ' · ' + city}{venue && ' · ' + venue}</p>
					<a className="text-xs font-semibold underline underline-offset-4" href="https://matchday.fcakron.ru/" target="_blank" rel="noopener noreferrer">
						На сайте ФК «Акрон» ↗
					</a>
				</div>
			</article>
		)
	}
	const { category, city, name, venue, organizer } = tournament
	return (
		<GlassCard className="flex h-full overflow-hidden">
			<Dates {...tournament} />
			<div className="flex min-w-0 flex-col items-start gap-2 p-4 sm:px-5 sm:py-[18px]">
				<CategoryBadge category={category} />
				<h3 className="text-sm font-semibold leading-snug sm:text-base">{name}</h3>
				<div className="flex items-start gap-2 text-sm">
					<svg className="mt-0.5 size-4 shrink-0 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
						<path d="M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12Z" />
						<circle cx="12" cy="10" r="2.6" />
					</svg>
					<span>{city}{venue && <span className="text-muted-foreground"> · {venue}</span>}</span>
				</div>
				{organizer && (
					<div className="flex items-center gap-2 text-sm text-muted-foreground">
						<svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
							<circle cx="12" cy="7" r="4" />
							<path d="M4 21v-2a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v2" />
						</svg>
						<span><span className="sr-only">Организатор: </span>{organizer}</span>
					</div>
				)}
			</div>
		</GlassCard>
	)
}
