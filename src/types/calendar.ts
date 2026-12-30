export type CalendarTournament = {
	name: string
	start: string
	end: string
	city: string
	venue?: string
	organizer?: string
	category: number
}

export type AkronMatch = {
	date: string
	time: string
	home: boolean
	opponent: string
	competition: string
	city?: string
	venue?: string
}

export type DateOption = { start: string; end: string }

export type ParkEvent = {
	name: string
	stage?: number
	tentative?: boolean
	city: string
	venue: string
	organizer: string
	options: DateOption[]
}

export type CalendarEvent = CalendarTournament | (ParkEvent & DateOption & { category: 'h3' }) | (AkronMatch & {
	name: string
	start: string
	end: string
	category: 'akron'
})

export type CalendarSeason = {
	year: number
	categories: Record<string, string>
	tournaments: CalendarTournament[]
	matches?: AkronMatch[]
	h3Events?: ParkEvent[]
}
