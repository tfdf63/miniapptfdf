export type CalendarTournament = {
	name: string
	start: string
	end: string
	city: string
	venue?: string
	organizer?: string
	category: number
}

export type CalendarSeason = {
	year: number
	categories: Record<string, string>
	tournaments: CalendarTournament[]
}
