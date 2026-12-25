import type { Category } from '../../content/types'

/** Colour field per subject: [background class, highlight colour for the simulation]. */
const FIELDS: Record<Category, [string, string]> = {
  math: ['bg-lavender', '--pop-coral'],
  physics: ['bg-butter', '--pop-coral'],
  cs: ['bg-sky', '--pop-coral'],
}
export const topicField = (category: Category) => FIELDS[category]
