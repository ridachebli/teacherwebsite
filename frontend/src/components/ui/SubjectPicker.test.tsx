import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import type { Category } from '../../content/types'
import '../../i18n'
import { SubjectPicker } from './SubjectPicker'

it('lets a student pick several subjects, kept in a fixed order', () => {
  let picked: Category[] = []
  function Form() {
    const [value, setValue] = useState<Category[]>([])
    picked = value
    return <SubjectPicker value={value} onChange={setValue} />
  }
  render(<Form />)
  const [math, physics, cs] = screen.getAllByRole('checkbox')
  fireEvent.click(physics)
  fireEvent.click(math)
  expect(picked).toEqual(['math', 'physics'])
  fireEvent.click(physics)
  fireEvent.click(cs)
  expect(picked).toEqual(['math', 'cs'])
})
