/** Per-page <title> and description (React 19 hoists these into <head>). */
export function Seo({ title, description, brand }: { title: string; description?: string; brand: string }) {
  return (
    <>
      <title>{`${title} · ${brand}`}</title>
      {description && <meta name="description" content={description} />}
    </>
  )
}
