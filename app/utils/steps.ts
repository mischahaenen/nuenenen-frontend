import type { Step } from '~/types/step'

export const MAIN_STEPS = [
  'biberstufe',
  'wolfsstufe',
  'pfadistufe',
  'piostufe',
  'roverstufe',
]

export const STEP_ORDER = [
  ...MAIN_STEPS,
  'elternrat',
  ...MAIN_STEPS.map((step) => `${step}infos`),
]

export const stepListQuery = {
  sort: 'id:asc',
  'fields[0]': 'Name',
  'fields[1]': 'Slug',
  'fields[2]': 'Description',
  populate: 'logo',
}

export const orderSteps = <T extends Pick<Step, 'Slug'>>(
  steps: T[],
  order: string[],
) => {
  const position = (step: T) => order.indexOf(step.Slug.toLowerCase())
  return steps
    .filter((step) => position(step) !== -1)
    .sort((a, b) => position(a) - position(b))
}
