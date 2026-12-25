import { Model3D } from '../model/Model3D'

/**
 * Portrait slot. Set "photo" in the content settings (e.g. "/photo.jpg" placed
 * in frontend/public/). Until then a turning model stands in for it.
 */
export function Avatar({ photo, alt }: { photo?: string; alt: string }) {
  if (photo) return <img src={photo} alt={alt} className="aspect-[4/5] w-full rounded-xl object-cover" loading="lazy" />
  return (
    <div className="on-board aspect-[4/5] w-full overflow-hidden rounded-xl">
      <Model3D form="cap" className="size-full" />
    </div>
  )
}
