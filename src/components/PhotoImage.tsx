import { imageSize } from "../lib/imageSize"

type PhotoImageProps = {
  src: string
  alt: string
  className?: string
  aspect?: string
  objectPosition?: string
  tint?: boolean
  /** Scales the image up within its frame for a tighter, more cropped-in
      feel — pair with an off-centre `objectPosition` rather than "center". */
  zoom?: boolean
  /** Above the fold: load straight away at high priority instead of lazily. */
  priority?: boolean
}

export default function PhotoImage({
  src,
  alt,
  className = "",
  aspect = "aspect-[4/5]",
  objectPosition = "center",
  tint = false,
  zoom = false,
  priority = false,
}: PhotoImageProps) {
  return (
    <div
      className={`relative ${aspect} w-full overflow-hidden ${className}`}
    >
      <img
        src={src}
        alt={alt}
        {...imageSize(src)}
        className={`h-full w-full object-cover ${tint ? "grayscale contrast-125" : ""} ${zoom ? "scale-125" : ""}`}
        style={{ objectPosition }}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
      {tint && (
        <div
          className="absolute inset-0 bg-brand mix-blend-color"
          aria-hidden="true"
        />
      )}
    </div>
  )
}
