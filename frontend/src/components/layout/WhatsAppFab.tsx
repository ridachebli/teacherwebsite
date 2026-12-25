import { motion } from 'motion/react'
import { useLocalized } from '../../lib/useLocalized'
import { useWhatsApp } from '../../lib/useWhatsApp'
import { WhatsAppIcon } from './WhatsAppIcon'

/** Floating WhatsApp button, bottom-end corner (flips in RTL). */
export function WhatsAppFab() {
  const { t } = useLocalized()
  const { defaultLink } = useWhatsApp()

  return (
    <motion.a
      href={defaultLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('common.chatOnWhatsapp')}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: 'spring', stiffness: 260, damping: 18 }}
      className="group fixed end-5 bottom-5 z-40 flex items-center rounded-full bg-[#1c6b4c] shadow-lg shadow-black/20 p-3.5 text-white transition duration-300 ease-drop hover:bg-[#175a40] sm:end-8 sm:bottom-8"
    >
      <WhatsAppIcon className="size-7" />
      <span className="hidden max-w-0 overflow-hidden font-medium whitespace-nowrap transition-all duration-300 group-hover:max-w-56 group-hover:px-2 sm:inline">
        {t('common.chatOnWhatsapp')}
      </span>
    </motion.a>
  )
}
