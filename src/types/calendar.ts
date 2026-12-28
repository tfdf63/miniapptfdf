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

export type CalendarEvent = CalendarTournament | (AkronMatch & {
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
}
