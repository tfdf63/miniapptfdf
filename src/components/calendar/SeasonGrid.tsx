import { TournamentCard } from '@/components/calendar/TournamentCard'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import type { CalendarSeason, CalendarTournament } from '@/types/calendar'

const colors = [
	'bg-emerald-200 text-emerald-950 dark:bg-emerald-300',
	'bg-amber-300 text-amber-950',
	'bg-blue-200 text-blue-950 dark:bg-sky-300',
	'bg-blue-700 text-white dark:bg-blue-600',
	'bg-violet-300 text-violet-950',
	'bg-pink-300 text-pink-950',
]

const dateLabel = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', timeZone: 'UTC' })

function GridEntry({ tournament, month, days, description }: {
	tournament: CalendarTournament
	month: number
	days: number
	description: string
}) {
	const { start, end, name, city, venue, category } = tournament
	const first = new Date(start)
	const last = new Date(end)
	const from = first.getUTCMonth() + 1 === month ? first.getUTCDate() : 1
	const to = last.getUTCMonth() + 1 === month ? last.getUTCDate() : days
	const dates = dateLabel.format(first) + (start === end ? '' : ' – ' + dateLabel.format(last))
	const label = [name, city, dates, category + ' категория'].join(', ')

	return (
		<Sheet>
			<SheetTrigger
				style={{ gridRow: from + ' / ' + (to + 1) }}
				className={cn(
					'mx-0.5 my-px flex min-w-0 flex-col items-center justify-center rounded px-1 text-center text-xs leading-[14px] hover:brightness-110 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary',
					colors[category],
				)}
				title={label}
				aria-label={label}
			>
				<span className={cn('w-full font-bold', to === from ? 'truncate' : 'line-clamp-2')}>{name}</span>
				{to > from && <span className="w-full truncate text-[11px]">{city}</span>}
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

type SeasonGridProps = CalendarSeason & {
	months: { number: number; label: string }[]
}

export function SeasonGrid({ year, months, categories, tournaments }: SeasonGridProps) {
	return (
		<div className="space-y-3">
			<div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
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
				{months.map(({ number, label }) => {
					const days = new Date(Date.UTC(year, number, 0)).getUTCDate()
					const first = year + '-' + String(number).padStart(2, '0') + '-01'
					const last = first.slice(0, 8) + days
					const entries = tournaments.filter((t) => t.start <= last && t.end >= first)
					return (
						<section key={number} className="min-w-[155px] flex-1 border-r border-primary/25 last:border-0">
							<h2 className="sticky top-0 z-20 border-b border-primary/30 bg-sky-100 py-2.5 text-center text-xs font-semibold dark:bg-slate-800">
								{label}
							</h2>
							<div className="relative">
								{Array.from({ length: days }, (_, i) => {
									const weekday = new Date(Date.UTC(year, number - 1, i + 1)).getUTCDay()
									return (
										<div key={i} aria-hidden className={cn(
											'h-[22px] border-b border-foreground/[.07] text-center text-[11px] leading-[21px] tabular-nums text-muted-foreground',
											(weekday === 0 || weekday === 6) && 'bg-foreground/[.08] font-semibold text-foreground',
										)}>
											<div className="w-6 border-r border-foreground/[.07]">{i + 1}</div>
										</div>
									)
								})}
								{/* Rows are dates. Concurrent tournaments flow into adjacent columns. */}
								<div className="absolute inset-0 left-6 grid auto-cols-fr grid-flow-col-dense auto-rows-[22px]">
									{entries.map((t) => (
										<GridEntry
											key={[t.start, t.city, t.name].join('/')}
											tournament={t}
											month={number}
											days={days}
											description={categories[t.category]}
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
