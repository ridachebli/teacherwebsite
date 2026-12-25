import type { ReactNode } from 'react'
import type { Form } from '../model/forms'
import { Model3D } from '../model/Model3D'
import { Headline } from './Headline'

interface Props {
  title: string
  intro?: string
  /** The object this page is known by. */
  form: Form
  children?: ReactNode
}

export function PageHero({ title, intro, form, children }: Props) {
  return (
    <section className="on-board relative overflow-hidden pt-16">
      <div className="wrap grid items-center gap-x-20 lg:min-h-[78svh] lg:grid-cols-[1.15fr_1fr]">
        <div className="relative z-10 pt-14 pb-4 lg:py-24">
          <h1 className="display-page">
            <Headline text={title} />
          </h1>
          {intro && <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">{intro}</p>}
          {children}
        </div>
        <div className="flex flex-col pt-4 pb-10 lg:h-[78svh] lg:py-12">
          <Model3D form={form} className="h-[36svh] w-full lg:h-auto lg:min-h-0 lg:flex-1" />
        </div>
      </div>
    </section>
  )
}
