import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it } from 'vitest'
import { ContentContext } from '../../content/context'
import { fallbackContent } from '../../content/load'
import i18n from '../../i18n'
import { WhishButton } from './WhishButton'

function renderWith(whish: { number: string; link?: string }) {
  const { settings } = fallbackContent
  const content = { ...fallbackContent, settings: { ...settings, contact: { ...settings.contact, whish } } }
  return render(
    <MemoryRouter>
      <ContentContext.Provider value={{ content, source: 'api' }}>
        <WhishButton />
      </ContentContext.Provider>
    </MemoryRouter>,
  )
}

describe('WhishButton', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true
    }
    return void i18n.changeLanguage('en')
  })

  it('opens the payment link of the tutor when there is one', () => {
    renderWith({ number: '03903583', link: 'https://whish.money/app/pay/abc' })
    expect(screen.getByRole('link', { name: 'Pay with Whish' })).toHaveAttribute('href', 'https://whish.money/app/pay/abc')
  })

  it('never follows a link to another address, and shows and copies the number instead', async () => {
    const user = userEvent.setup()
    renderWith({ number: '03903583', link: 'https://whish.money.example.com/app/pay/abc' })
    expect(screen.queryByRole('link')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Pay with Whish' }))
    expect(screen.getByText('03 903 583')).toBeInTheDocument()
    expect(await screen.findByText('Copied')).toBeInTheDocument()
    expect(await navigator.clipboard.readText()).toBe('03903583')
  })
})
