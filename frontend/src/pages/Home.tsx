import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { HomeHero } from '../components/home/HomeHero'
import { OfferBand } from '../components/home/OfferBand'
import { RollingSteps } from '../components/home/RollingSteps'
import { SubjectBook } from '../components/home/SubjectBook'
import { ThrowScene } from '../components/home/ThrowScene'
import { TopicLab } from '../components/home/TopicLab'
import { CtaBand } from '../components/ui/CtaBand'
import { FaqList } from '../components/ui/FaqList'
import { FormulaMarquee } from '../components/ui/FormulaMarquee'
import { Section } from '../components/ui/Section'
import { Seo } from '../components/ui/Seo'
import { ReviewWall } from '../components/reviews/ReviewWall'
import { useContent } from '../content/context'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'

export default function Home() {
  const { content } = useContent()
  const { t, p } = useLocalized()
  const brand = useBrand()
  const s = content.settings

  return (
    <>
      <Seo title={t('seo.home')} description={p(s.tagline)} brand={brand} />

      <HomeHero />

      <FormulaMarquee className="bg-surface-2" />
      <OfferBand />
      <SubjectBook />
      <ThrowScene />
      <TopicLab />
      <RollingSteps />

      <Section title={t('reviews.title')} className="bg-bg">
        <ReviewWall reviews={content.reviews} />
      </Section>

      <Section className="bg-surface-2" title={t('home.faqTitle')}>
        <FaqList faqs={content.faqs.slice(0, 4)} />
        <Link to="/contact#faq" className="group mt-8 inline-flex items-center gap-2 text-lg font-medium underline decoration-pop-butter underline-offset-4">
          {t('home.faqMore')}
          <ArrowRight className="size-5 transition duration-300 ease-drop group-hover:translate-x-2 rtl:-scale-x-100 rtl:group-hover:-translate-x-2" aria-hidden="true" />
        </Link>
      </Section>

      <CtaBand />
    </>
  )
}
