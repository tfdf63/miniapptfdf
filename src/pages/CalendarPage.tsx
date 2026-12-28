import { useEffect, useState } from 'react'
import { fetchCalendar } from '@/api/events'
import { Footer } from '@/components/Footer'
import { SeasonGrid } from '@/components/calendar/SeasonGrid'
import { CategoryBadge, TournamentCard } from '@/components/calendar/TournamentCard'
import { PageShell } from '@/components/layout/PageShell'
import { PageMeta } from '@/components/seo/PageMeta'
import { Button } from '@/components/ui/button'
import { GlassCard } from '@/components/ui/glass-card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import type { CalendarEvent, CalendarSeason } from '@/types/calendar'

const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
	'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']

function monthOf(date: string) {
	return Number(date.slice(5, 7))
}

function countLabel(count: number, one: string, few: string, many: string) {
	const form = new Intl.PluralRules('ru').select(count)
	return count + ' ' + (form === 'one' ? one : form === 'few' ? few : many)
}

function calendarEvents(season: CalendarSeason): CalendarEvent[] {
	const matches = (season.matches ?? []).map((match) => ({
		...match,
		category: 'akron' as const,
		start: match.date,
		end: match.date,
		name: match.home ? 'Акрон — ' + match.opponent : match.opponent + ' — Акрон',
	}))
	return [...season.tournaments, ...matches].sort((a, b) => a.start.localeCompare(b.start))
}

function eventCounts(events: CalendarEvent[]) {
	const matches = events.filter((event) => event.category === 'akron').length
	const tournaments = events.length - matches
	return [
		tournaments && countLabel(tournaments, 'турнир', 'турнира', 'турниров'),
		matches && countLabel(matches, 'матч', 'матча', 'матчей'),
	].filter(Boolean).join(' · ')
}

function categoryName(value: string) {
	if (value === 'akron') return 'ФК «Акрон»'
	if (value === 'golf') return 'Диск-гольф'
	return value + ' категория'
}

function Schedule({ season, events }: { season: CalendarSeason; events: CalendarEvent[] }) {
	const [view, setView] = useState<number | 'grid'>(0)
	const month = view === 'grid' ? 0 : view
	const [city, setCity] = useState('')
	const [category, setCategory] = useState('')
	const [expanded, setExpanded] = useState(false)
	const { categories } = season
	const cities = [...new Set(events.flatMap((t) => t.city ? [t.city] : []))].sort((a, b) => a.localeCompare(b, 'ru'))
	const available = months.map((_, i) => i + 1).filter((m) =>
		events.some((t) => monthOf(t.start) <= m && monthOf(t.end) >= m),
	)
	const filtered = events.filter((t) =>
		(!city || city === t.city) && (!category || category === String(t.category) || (category === 'golf' && t.category !== 'akron')),
	)
	const groups = (month ? [month] : available).map((m) => ({
		month: m,
		// In the full season, a tournament belongs to its starting month only.
		items: filtered.filter((t) => month
			? monthOf(t.start) <= m && monthOf(t.end) >= m
			: monthOf(t.start) === m),
	})).filter((group) => group.items.length)

	function reset() {
		setCity('')
		setCategory('')
		if (view !== 'grid') setView(0)
	}

	if (!events.length) return <p>Расписание сезона пока не опубликовано.</p>

	return (
		<div className="space-y-7">
			<div className="space-y-3">
				<div role="group" aria-label="Вид календаря и месяц" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
					{([0, 'grid', ...available] as const).map((m) => (
						<button
							key={m}
							onClick={() => setView(m)}
							aria-pressed={view === m}
							aria-label={m === 'grid' ? 'Календарь' : months[m - 1] ?? 'Весь сезон'}
							className={cn(
								'flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border text-[13px] font-semibold transition-colors sm:flex-none sm:px-2 sm:text-sm md:px-3 xl:px-4',
								m === 0 || m === 'grid' ? 'basis-[32%] sm:basis-auto' : 'order-last basis-[10%] max-[365px]:basis-[20%] sm:order-none sm:basis-auto',
								view === m
									? 'border-primary bg-primary text-primary-foreground shadow-neon-sm'
									: 'glass-panel hover:border-primary hover:text-primary',
							)}
						>
							{m === 'grid' ? (
								<>
									<svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
										<rect x="3" y="4" width="18" height="17" rx="3" />
										<path d="M3 10h18M9 10v11m6-11v11M3 15.5h18M8 2v5m8-5v5" />
									</svg>
									Календарь
								</>
							) : m === 0 ? 'Весь сезон' : (
								<>
									<span className="hidden lg:inline">{months[m - 1]}</span>
									<span className="lg:hidden">{months[m - 1].slice(0, 3)}</span>
								</>
							)}
						</button>
					))}
					<Button
						variant="outline-glass"
						aria-label="Фильтры и категории"
						aria-expanded={expanded}
						aria-controls="calendar-filters"
						className="ml-auto min-h-10 basis-[29%] gap-1 rounded-xl px-1 text-[13px] sm:basis-auto sm:px-2 sm:text-sm lg:px-4"
						onClick={() => setExpanded(!expanded)}
					>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
							<path d="M3 7h3m6 0h9M3 17h9m6 0h3" />
							<circle cx="9" cy="7" r="3" /><circle cx="15" cy="17" r="3" />
						</svg>
						<span>Фильтры</span>
						{(city || category) && <span className="size-2 rounded-full bg-primary" />}
					</Button>
				</div>
				<GlassCard id="calendar-filters" hidden={!expanded} className="p-4 sm:p-5">
					<div className="flex flex-wrap gap-3">
						<select aria-label="Город" className="h-11 flex-1 rounded-xl border bg-card px-3" value={city} onChange={(e) => setCity(e.target.value)}>
							<option value="">Все города</option>
							{cities.map((name) => <option key={name}>{name}</option>)}
						</select>
						<select aria-label="Категория" className="h-11 flex-1 rounded-xl border bg-card px-3" value={category} onChange={(e) => setCategory(e.target.value)}>
							<option value="">Все категории</option>
							{!!season.matches?.length && <option value="akron">ФК «Акрон»</option>}
							{!!season.matches?.length && <option value="golf">Диск-гольф</option>}
							{Object.keys(categories).map((n) => <option key={n} value={n}>{n} категория</option>)}
						</select>
						<Button variant="ghost-glow" onClick={reset}>Сбросить</Button>
					</div>
					<details className="mt-4">
						<summary className="cursor-pointer text-sm font-semibold">Что означают категории турниров?</summary>
						<ul className="mt-3 grid gap-3 lg:grid-cols-2">
							{Object.entries(categories).map(([n, label]) => (
								<li key={n} className="flex items-center gap-3 text-sm text-muted-foreground">
									<CategoryBadge category={Number(n)} /> {label}
								</li>
							))}
						</ul>
					</details>
				</GlassCard>
				{!expanded && (city || category) && (
					<div className="flex flex-wrap items-center gap-2 text-sm">
						{[city, category && categoryName(category)].filter(Boolean).join(' · ')}
						<Button variant="ghost-glow" onClick={reset}>Сбросить</Button>
					</div>
				)}
			</div>
			<div className="space-y-8" aria-live="polite">
				{view === 'grid' && filtered.length > 0 && (
					<SeasonGrid
						year={season.year}
						categories={categories}
						months={available.map((number) => ({ number, label: months[number - 1] }))}
						events={filtered}
					/>
				)}
				{view !== 'grid' && groups.map((group) => (
					<section key={group.month}>
						<div className="mb-4 flex items-center gap-3">
							<h2 className="text-lg font-semibold sm:text-xl">{months[group.month - 1]}</h2>
							<span className="text-sm text-muted-foreground">{eventCounts(group.items)}</span>
							<div className="h-px flex-1 bg-gradient-to-r from-primary/40 to-transparent" />
						</div>
						<ul className="grid gap-4 lg:grid-cols-2">
							{group.items.map((t) => (
								<li key={[t.start, t.city, t.name].join('/')}>
									<TournamentCard tournament={t} />
								</li>
							))}
						</ul>
					</section>
				))}
				{!groups.length && (
					<div className="space-y-3 py-8 text-center">
						<p>По выбранным фильтрам событий нет.</p>
						<Button variant="outline-glass" onClick={reset}>Показать весь сезон</Button>
					</div>
				)}
			</div>
		</div>
	)
}

export function CalendarPage() {
	const [seasons, setSeasons] = useState<CalendarSeason[]>([])
	const [year, setYear] = useState<number>()
	const [failed, setFailed] = useState(false)
	const [attempt, setAttempt] = useState(0)

	useEffect(() => {
		let ignore = false
		fetchCalendar().then((data) => {
			if (!ignore) {
				if (data.seasons?.length) setSeasons(data.seasons)
				else setFailed(true)
			}
		}).catch(() => {
			if (!ignore) setFailed(true)
		})
		return () => { ignore = true }
	}, [attempt])

	const season = seasons.find((s) => s.year === year) ?? seasons[0]
	const events = season ? calendarEvents(season) : []
	const cities = new Set(season?.tournaments.map((t) => t.city))
	return (
		<>
			<PageMeta noindex title={season ? 'Календарь турниров и матчей — ' + season.year : 'Календарь турниров'} />
			<PageShell wide className="overflow-x-clip">
				<div className="space-y-6">
					<header className="relative isolate flex min-h-40 flex-col items-start justify-center overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-r from-card via-card/70 to-primary/10 px-4 py-6 sm:min-h-[210px] sm:px-8">
						<img src="/images/calendar.svg" alt="" className="absolute inset-y-0 -right-10 -z-10 h-full w-[62%] object-cover object-[62%] [mask-image:linear-gradient(to_right,transparent,black_55%)] sm:right-0 sm:w-[47%] sm:[mask-image:linear-gradient(to_right,transparent,black_36%)]" />
						<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-sky-800 dark:text-primary sm:text-sm">
							<span className="h-0.5 w-6 bg-primary" />
							{seasons.length > 1 ? (
								<select className="rounded-lg border bg-card p-1.5" aria-label="Сезон" value={season.year} onChange={(e) => setYear(Number(e.target.value))}>
									{seasons.map((s) => <option value={s.year} key={s.year}>Сезон {s.year}</option>)}
								</select>
							) : season ? 'Сезон ' + season.year : 'Диск-гольф'}
						</div>
						<h1 className="my-3 max-w-[65%] text-xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
							Календарь <span className="neon-text">турниров</span>
						</h1>
						{season && (
							<p className="max-w-[61%] text-xs text-muted-foreground sm:text-base">
								{season.matches?.length ? (
									<>{eventCounts(events)}<span className="hidden sm:inline"> ФК «Акрон»</span></>
								) : (
									<>{eventCounts(events)} · {countLabel(cities.size, 'город', 'города', 'городов')}</>
								)}
							</p>
						)}
					</header>
					{failed ? (
						<div role="alert" className="space-y-3">
							<p>Не удалось загрузить календарь турниров.</p>
							<Button onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Попробовать ещё раз</Button>
						</div>
					) : season ? (
						<Schedule key={season.year} season={season} events={events} />
					) : (
						<Skeleton className="glass-panel h-40 rounded-2xl" />
					)}
				</div>
				<Footer />
			</PageShell>
		</>
	)
}
