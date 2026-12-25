import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App'
import i18n from './i18n'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  it('renders the home page headline and a WhatsApp booking link', async () => {
    await i18n.changeLanguage('en')
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Math, physics and algorithms, clearly explained.')
    const links = screen.getAllByRole('link', { name: /schedule a session/i })
    expect(links.some((a) => a.getAttribute('href')?.startsWith('https://wa.me/'))).toBe(true)
    const message = new URL(links[0].getAttribute('href')!).searchParams.get('text')
    expect(message).toMatch(/^Hi Teacher Mariam! .*schedule a session/)
    expect(document.body.textContent).not.toMatch(/freidy|trial/i)
  })

  it('renders every page without crashing', async () => {
    await i18n.changeLanguage('en')
    for (const path of ['/about', '/subjects', '/solved', '/pricing', '/contact', '/login', '/signup', '/forgot', '/reset', '/nope']) {
      const { unmount } = renderAt(path)
      expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
      unmount()
    }
  })

  it('shows the solved problems page as coming soon and uncovers an answer on request', async () => {
    await i18n.changeLanguage('en')
    renderAt('/solved')
    expect(await screen.findByText('Coming soon')).toBeInTheDocument()
    expect(screen.getByText('5 m/s²')).toHaveClass('invisible')
    await userEvent.click(screen.getAllByRole('button', { name: 'Show the answer' })[1])
    expect(screen.getByText('5 m/s²')).not.toHaveClass('invisible')
  })

  it('teaches all three subject areas, computer science included', async () => {
    await i18n.changeLanguage('en')
    renderAt('/subjects')
    for (const name of ['Mathematics', 'Physics', 'Computer Science', 'Network Basics', 'Algorithms']) {
      expect(await screen.findByRole('heading', { name })).toBeInTheDocument()
    }
  })

  it('sends visitors without an account to the login page', async () => {
    await i18n.changeLanguage('en')
    for (const path of ['/account', '/admin']) {
      const { unmount } = renderAt(path)
      expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
      unmount()
    }
  })

  it('renders in Arabic', async () => {
    await i18n.changeLanguage('ar')
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('رياضيات وفيزياء وخوارزميات')
    expect(document.documentElement.dir).toBe('rtl')
  })
})
