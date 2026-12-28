import { akronColor, MatchIcon, TournamentCard } from '@/components/calendar/TournamentCard'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { CalendarEvent } from '@/types/calendar'

const colors = [
	'bg-emerald-200 text-emerald-950 dark:bg-emerald-300',
	'bg-amber-300 text-amber-950',
	'bg-blue-200 text-blue-950 dark:bg-sky-300',
	'bg-blue-700 text-white dark:bg-blue-600',
	'bg-violet-300 text-violet-950',
	'bg-pink-300 text-pink-950',
]

const dateLabel = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', timeZone: 'UTC' })

type Segment = { tournament: CalendarEvent; from: number; to: number; continuation?: boolean }

// Keep day numbers aligned across months. Each simultaneous event gets its own row.
function layoutMonth(days: CalendarEvent[][], heights: number[]) {
	const segments: Segment[] = []
	let row = 1
	days.forEach((items, day) => {
		items.forEach((tournament, index) => {
			const from = row + index
			const to = index === items.length - 1 ? row + heights[day] - 1 : from
			const previous = segments[segments.length - 1]
			if (previous?.tournament === tournament && previous.to + 1 === from) previous.to = to
			else segments.push({ tournament, from, to, continuation: days[day - 1]?.includes(tournament) })
		})
		row += heights[day]
	})
	return segments
}

function GridEntry({ tournament, from, to, continuation, description }: Segment & {
	description: string
}) {
	const { start, end, name, city, venue, category } = tournament
	const first = new Date(start)
	const last = new Date(end)
	const dates = dateLabel.format(first) + (start === end ? '' : ' – ' + dateLabel.format(last))
	const match = tournament.category === 'akron' ? tournament : null
	const label = [name, city, dates, match ? match.time + ' СМР' : category + ' категория',
		match && (match.home ? 'Домашний матч' : 'Гостевой матч')].filter(Boolean).join(', ')

	return (
		<Sheet>
			<SheetTrigger
				style={{ gridRow: from + ' / ' + (to + 1) }}
				className={cn(
					'mx-0.5 my-px flex min-w-0 flex-col items-center justify-center rounded px-1 text-center text-xs leading-[14px] hover:brightness-110 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary',
					category === 'akron' ? akronColor : colors[category],
				)}
				title={label}
				aria-label={label}
			>
				{match ? (
					<span className="flex w-full items-center justify-center gap-1 text-[11px] font-bold">
						<MatchIcon home={match.home} />
						<span className="truncate">{match.opponent}</span>
					</span>
				) : (
					<span className={cn('w-full font-bold', continuation && 'text-[11px] tracking-tight', to === from ? 'truncate' : 'line-clamp-2')}>
						{continuation && '↳'}{name}
					</span>
				)}
				{to > from && <span className="w-full truncate text-[11px]">{match ? match.time + ' СМР' : city}</span>}
				{to - from >= 2 && venue && <span className="w-full truncate text-[11px]">{venue}</span>}
			</SheetTrigger>
			<SheetContent className="mx-auto max-w-lg !bg-background px-4 pb-8">
				<SheetTitle className="sr-only">{name}</SheetTitle>
				<SheetDescription className="mb-3">{description}</SheetDescription>
				<TournamentCard tournament={tournament} />
				<SheetClose asChild>
					<Button variant="outline-glass" className="mt-4 w-full">Закрыть</Button>
				</SheetClose>
			</SheetContent>
		</Sheet>
	)
}

type SeasonGridProps = {
	year: number
	categories: Record<string, string>
	events: CalendarEvent[]
	months: { number: number; label: string }[]
}

export function SeasonGrid({ year, months, categories, events }: SeasonGridProps) {
	const columns = months.map(({ number, label }) => {
		const count = new Date(Date.UTC(year, number, 0)).getUTCDate()
		const days = Array.from({ length: count }, (_, day) => {
			const date = new Date(Date.UTC(year, number - 1, day + 1)).toISOString().slice(0, 10)
			return events.filter((event) => event.start <= date && date <= event.end)
		})
		return { number, label, days }
	})
	const heights = Array.from({ length: 31 }, (_, day) =>
		Math.max(1, ...columns.map(({ days }) => days[day]?.length ?? 0)),
	)
	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
				{events.some((event) => event.category === 'akron') && (
					<span className="flex items-center gap-2">
						<span className={cn('size-2.5 rounded-sm', akronColor)} />ФК «Акрон»
						<span className="flex items-center gap-1"><MatchIcon home />Дома</span>
						<span className="flex items-center gap-1"><MatchIcon home={false} />В гостях</span>
					</span>
				)}
				{Object.keys(categories).map(Number).sort((a, b) => (a || 6) - (b || 6)).map((category) => (
					<span key={category} className="flex items-center gap-1.5" title={categories[category]}>
						<span className={cn('size-2.5 rounded-sm', colors[category])} />
						{category} категория
					</span>
				))}
				<span className="flex items-center gap-1.5 sm:ml-auto">
					<span className="size-2.5 rounded-sm border border-foreground/10 bg-foreground/10" />
					Выходные
				</span>
				<span className="ml-auto xl:hidden">Листайте по горизонтали ↔</span>
			</div>
			<div
				role="region"
				aria-label={'Календарь турниров на ' + year + ' год'}
				tabIndex={0}
				className="flex max-h-[calc(100dvh-6rem)] overflow-auto rounded-xl border border-primary/30 bg-card/85 focus-visible:outline-primary"
			>
				{columns.map(({ number, label, days }) => {
					const entries = layoutMonth(days, heights)
					return (
						<section key={number} className="min-w-[137px] flex-1 border-r border-primary/25 last:border-0">
							<h2 className="sticky top-0 z-20 border-b border-primary/30 bg-sky-100 py-2.5 text-center text-xs font-semibold dark:bg-slate-800">
								{label}
							</h2>
							<div className="relative">
								{days.map((_, i) => {
									const weekday = new Date(Date.UTC(year, number - 1, i + 1)).getUTCDay()
									return (
										<div key={i} aria-hidden style={{ height: heights[i] * 22 }} className={cn(
											'border-b border-foreground/[.07] text-center text-[11px] tabular-nums text-muted-foreground',
											(weekday === 0 || weekday === 6) && 'bg-foreground/[.08] font-semibold text-foreground',
										)}>
											<div className="grid h-full w-5 place-items-center border-r border-foreground/[.07]">{i + 1}</div>
										</div>
									)
								})}
								<div className="absolute inset-0 left-5 grid grid-cols-1 auto-rows-[22px]">
									{entries.map(({ tournament, from, to, continuation }) => (
										<GridEntry
											key={from}
											tournament={tournament}
											from={from}
											to={to}
											continuation={continuation}
											description={tournament.category === 'akron' ? 'ФК «Акрон» · Время самарское' : categories[tournament.category]}
										/>
									))}
								</div>
							</div>
						</section>
					)
				})}
			</div>
		</div>
	)
}
