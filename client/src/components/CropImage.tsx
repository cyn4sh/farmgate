import { useState } from 'react'

// Photos live in public/crops/<name>.jpg; a missing file leaves the gradient showing
export default function CropImage({ name }: { name: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null

  return (
    <img
      src={`/crops/${name.toLowerCase()}.jpg`}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="absolute inset-0 h-full w-full object-cover saturate-125 transition duration-500 group-hover:scale-105"
    />
  )
}
