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

	it('starts in the grid and shows a cross-month tournament in either month', async () => {
		renderCalendar()
		expect(await screen.findByRole('button', { name: 'Календарь' })).toHaveAttribute('aria-pressed', 'true')
		expect(screen.queryByRole('button', { name: 'Весь сезон' })).toBeNull()
		expect(screen.getByRole('region', { name: /Календарь турниров/ })).toBeInTheDocument()
		clickButton('Июль')
		expect(screen.getByText('31 июля – 1 августа')).toBeInTheDocument()
		expect(screen.getByText('Masters Cup')).toBeInTheDocument()
		expect(screen.queryByRole('heading', { name: 'Чемпионат России' })).toBeNull()
		clickButton('Август')
		expect(screen.getByText('Masters Cup')).toBeInTheDocument()
		expect(screen.getByRole('heading', { name: 'Чемпионат России' })).toBeInTheDocument()
	})

	it('combines city and category 0, resets filters and changes seasons', async () => {
		renderCalendar()
		fireEvent.click(await screen.findByRole('button', { name: 'Август' }))
		clickButton('Фильтры и категории')
		fireEvent.change(screen.getByLabelText('Категория'), { target: { value: '0' } })
		expect(screen.queryByRole('heading', { name: 'Чемпионат России' })).toBeNull()
		fireEvent.change(screen.getByLabelText('Город'), { target: { value: 'Санкт-Петербург' } })
		expect(screen.queryByText('Masters Cup')).toBeNull()
		clickButton('Сбросить фильтры')
		expect(screen.getByRole('button', { name: 'Август' })).toHaveAttribute('aria-pressed', 'true')
		expect(screen.getByText('Masters Cup')).toBeInTheDocument()
		fireEvent.change(screen.getByLabelText('Сезон'), { target: { value: '2026' } })
		expect(screen.getByText('Расписание сезона пока не опубликовано.')).toBeInTheDocument()
		fireEvent.change(screen.getByLabelText('Сезон'), { target: { value: '2027' } })
		expect(screen.getByRole('button', { name: 'Календарь' })).toHaveAttribute('aria-pressed', 'true')
	})

	it('places each segment on the right dates and opens the complete tournament card', async () => {
		renderCalendar()
		const [july, august] = await screen.findAllByRole('button', { name: /Masters Cup/ })
		expect(july).toHaveStyle({ gridRow: '31 / 32' })
		expect(august).toHaveStyle({ gridRow: '1 / 2' })
		expect(screen.getByRole('button', { name: /Чемпионат России/ })).toHaveStyle({ gridRow: '5 / 9' })
		fireEvent.click(august)
		expect(screen.getByRole('dialog', { name: 'Masters Cup' })).toBeInTheDocument()
		expect(screen.getByText('31 июля – 1 августа')).toBeInTheDocument()
		clickButton('Закрыть')
		expect(screen.queryByRole('dialog')).toBeNull()
	})

	it('keeps filters across views and lets the user return to the list', async () => {
		renderCalendar()
		fireEvent.click(await screen.findByRole('button', { name: 'Август' }))
		clickButton('Фильтры и категории')
		fireEvent.change(screen.getByLabelText('Город'), { target: { value: 'Санкт-Петербург' } })
		clickButton('Календарь')
		expect(screen.queryByText('Masters Cup')).toBeNull()
		expect(screen.getByRole('button', { name: /Чемпионат России/ })).toBeInTheDocument()
		clickButton('Сбросить')
		expect(screen.getAllByRole('button', { name: /Masters Cup/ })).toHaveLength(2)
		clickButton('Июль')
		expect(screen.getAllByText('Masters Cup')).toHaveLength(1)
	})

	it('shows matches alongside tournaments on the same day and filters them independently', async () => {
		vi.mocked(fetchCalendar).mockResolvedValueOnce({ seasons: [{
			...season,
			matches: [
				{ date: '2027-08-08', home: true, opponent: 'Спартак', time: '14:00', city: 'Самара', competition: 'РПЛ' },
				{ date: '2027-03-01', home: false, opponent: 'Ахмат', time: '20:45', competition: 'РПЛ' },
			],
		}] })
		renderCalendar()
		const away = await screen.findByRole('button', { name: /Ахмат — Акрон.*Гостевой матч/ })
		expect(away.querySelector('svg')).toBeInTheDocument()
		clickButton('Март')
		expect(screen.getByText('Ахмат — Акрон')).toBeInTheDocument()
		expect(screen.getByText('Гостевой матч')).toBeInTheDocument()
		expect(screen.getByText('20:45 (СМР)')).toBeInTheDocument()
		clickButton('Календарь')
		expect(screen.getByRole('button', { name: /Чемпионат России/ })).toHaveStyle({ gridRow: '5 / 9' })
		const match = screen.getByRole('button', { name: /Акрон — Спартак.*Домашний матч/ })
		expect(match.querySelector('svg')).toBeInTheDocument()
		expect(match).toHaveStyle({ gridRow: '9 / 10' })
		fireEvent.click(match)
		expect(screen.getByText('Домашний матч')).toBeInTheDocument()
		clickButton('Закрыть')
		clickButton('Фильтры и категории')
		fireEvent.change(screen.getByLabelText('Категория'), { target: { value: 'akron' } })
		expect(screen.queryByText('Masters Cup')).toBeNull()
		expect(screen.getByRole('button', { name: /Акрон — Спартак/ })).toBeInTheDocument()
		fireEvent.change(screen.getByLabelText('Категория'), { target: { value: 'golf' } })
		expect(screen.queryByRole('button', { name: /Акрон — Спартак/ })).toBeNull()
	})

	it('retries when the request fails', async () => {
		vi.mocked(fetchCalendar).mockRejectedValueOnce(new Error('offline'))
		renderCalendar()
		await screen.findByRole('alert')
		clickButton('Попробовать ещё раз')
		expect(await screen.findByRole('region', { name: /Календарь турниров/ })).toBeInTheDocument()
	})
})
