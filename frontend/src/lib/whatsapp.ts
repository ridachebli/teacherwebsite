/** Builds a click-to-chat link: https://wa.me/<digits>?text=<message> */
export function buildWhatsAppLink(number: string, text?: string): string {
  const digits = number.replace(/\D/g, '')
  const base = `https://wa.me/${digits}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}
