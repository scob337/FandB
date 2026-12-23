import Image from 'next/image'

export function PageBanner({
  src,
  alt,
}: {
  src: string
  alt: string
}) {
  if (!src) return null

  return (
    <div className="public-page-banner-frame">
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={500}
        unoptimized
        className="public-page-banner"
      />
    </div>
  )
}
