import { useContent } from '../content/context'
import { useLocalized } from './useLocalized'
import { buildWhatsAppLink } from './whatsapp'

/** WhatsApp helpers bound to the tutor's number and the current language. */
export function useWhatsApp() {
  const { content } = useContent()
  const { t, p } = useLocalized()
  const number = content.settings.contact.whatsapp
  // messages greet with the title: "Hi Teacher Mariam"
  const tutor = p(content.settings.brand)

  return {
    number,
    link: (text?: string) => buildWhatsAppLink(number, text),
    defaultLink: buildWhatsAppLink(number, t('whatsapp.default', { tutor })),
    tutor,
  }
}
