import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { fetchCalendar } from '@/api/events'
import { renderWithProviders } from '@/test/render'

vi.mock('@/api/events', () => ({ fetchCalendar: vi.fn() }))

const season = {
	year: 2027,
	categories: { 0: 'Особые форматы', 1: 'Чемпионат России' },
	tournaments: [
		{ name: 'Masters Cup', start: '2027-07-31', end: '2027-08-01', city: 'Рыбинск', category: 0 },
		{ name: 'Чемпионат России', start: '2027-08-05', end: '2027-08-08', city: 'Санкт-Петербург', category: 1 },
	],
}

function renderCalendar() {
	renderWithProviders(<App />, { router: { initialEntries: ['/calendar'] } })
}

function clickButton(name: string) {
	fireEvent.click(screen.getByRole('button', { name }))
}

describe('CalendarPage', () => {
	beforeEach(() => {
		vi.mocked(fetchCalendar).mockResolvedValue({
			seasons: [season, { ...season, year: 2026, tournaments: [] }],
		})
	})

	it('shows cross-month tournaments once for the season and in either month', async () => {
		renderCalendar()
		await screen.findByText('Masters Cup')
		expect(screen.getAllByText('Masters Cup')).toHaveLength(1)
		expect(screen.getByText('31 июля – 1 августа')).toBeInTheDocument()
		clickButton('Июль')
		expect(screen.getByText('Masters Cup')).toBeInTheDocument()
		expect(screen.queryByRole('heading', { name: 'Чемпионат России' })).toBeNull()
		clickButton('Август')
		expect(screen.getByText('Masters Cup')).toBeInTheDocument()
		expect(screen.getByRole('heading', { name: 'Чемпионат России' })).toBeInTheDocument()
	})

	it('combines city and category 0, resets filters and changes seasons', async () => {
		renderCalendar()
		await screen.findByText('Masters Cup')
		clickButton('Фильтры и категории')
		fireEvent.change(screen.getByLabelText('Категория'), { target: { value: '0' } })
		expect(screen.queryByRole('heading', { name: 'Чемпионат России' })).toBeNull()
		fireEvent.change(screen.getByLabelText('Город'), { target: { value: 'Санкт-Петербург' } })
		expect(screen.queryByText('Masters Cup')).toBeNull()
		clickButton('Показать весь сезон')
		expect(screen.getByText('Masters Cup')).toBeInTheDocument()
		fireEvent.change(screen.getByLabelText('Сезон'), { target: { value: '2026' } })
		expect(screen.getByText('Расписание сезона пока не опубликовано.')).toBeInTheDocument()
	})

	it('retries when the request fails', async () => {
		vi.mocked(fetchCalendar).mockRejectedValueOnce(new Error('offline'))
		renderCalendar()
		await screen.findByRole('alert')
		clickButton('Попробовать ещё раз')
		expect(await screen.findByText('Masters Cup')).toBeInTheDocument()
	})
})
