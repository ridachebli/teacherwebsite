import {
  Atom,
  Binary,
  ChartColumn,
  Eye,
  Globe,
  ListChecks,
  MapPin,
  Monitor,
  Network,
  Rocket,
  Sigma,
  Sparkles,
  Thermometer,
  Triangle,
  Zap,
  type LucideProps,
} from 'lucide-react'

/** Maps the icon names used in the content JSON to Lucide icons. */
const icons = {
  sigma: Sigma,
  triangle: Triangle,
  'chart-column': ChartColumn,
  rocket: Rocket,
  zap: Zap,
  thermometer: Thermometer,
  eye: Eye,
  'list-checks': ListChecks,
  globe: Globe,
  monitor: Monitor,
  'map-pin': MapPin,
  atom: Atom,
  network: Network,
  binary: Binary,
} as const

export function Icon({ of: name, ...props }: { of: string | null | undefined } & Omit<LucideProps, "name">) {
  const Cmp = (name && icons[name as keyof typeof icons]) || Sparkles
  return <Cmp aria-hidden="true" {...props} />
}
