import { GlassCard } from '@/components/ui/glass-card'
import type { CalendarTournament } from '@/types/calendar'
import { cn } from '@/lib/utils'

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

function Dates({ start, end }: CalendarTournament) {
	const first = new Date(start)
	const last = new Date(end)
	const spansMonths = first.getUTCMonth() !== last.getUTCMonth()
	const single = start === end
	const label = single ? dayMonth.format(first) : dayMonth.format(first) + ' – ' + dayMonth.format(last)
	return (
		<div className="flex w-[76px] shrink-0 flex-col items-center justify-center gap-1 border-r border-primary/20 bg-primary/5 sm:w-28">
			<span className="sr-only">{label}</span>
			<div aria-hidden className="text-center font-display font-semibold text-sky-800 dark:text-primary">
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
			<span aria-hidden className="mt-1 text-xs uppercase text-muted-foreground">
				{weekDay.format(first)}{!single && ' – ' + weekDay.format(last)}
			</span>
		</div>
	)
}

export function TournamentCard({ tournament }: { tournament: CalendarTournament }) {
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
