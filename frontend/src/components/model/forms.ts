import type { Category } from '../../content/types'

/** The things on a student's desk. Each one is modelled in objects.ts. */
export type Form = 'notebook' | 'cradle' | 'laptop' | 'books' | 'openBook' | 'cap' | 'calculator' | 'cup' | 'compass'

/** The object that stands for each subject, and what it is showing. */
export const CATEGORY_FORM: Record<Category, { form: Form; caption: string }> = {
  math: { form: 'notebook', caption: 'y = sin x' },
  physics: { form: 'cradle', caption: 'm₁v₁ = m₂v₂' },
  cs: { form: 'laptop', caption: 'O(log n)' },
}
