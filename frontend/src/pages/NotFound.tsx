import { Button } from '../components/ui/Button'
import { PageHero } from '../components/ui/PageHero'
import { Seo } from '../components/ui/Seo'
import { useBrand } from '../lib/useSeo'
import { useLocalized } from '../lib/useLocalized'

/** x² + 1 = 0 has no real solution, and neither does this page. */
export default function NotFound() {
  const { t } = useLocalized()
  const brand = useBrand()

  return (
    <>
      <Seo title={t('seo.notFound')} brand={brand} />
      <PageHero title={t('notFound.title')} intro={t('notFound.text')} form="compass">
        <div className="mt-9">
          <Button to="/" size="lg">
            {t('notFound.home')}
          </Button>
        </div>
      </PageHero>
    </>
  )
}
