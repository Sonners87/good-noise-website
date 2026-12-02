import { imageDimensions } from "../content/imageDimensions"

// Looks up an imported image's intrinsic size from its URL. In dev the URL
// is the source path (…/dave-bio.webp); in a build Vite appends an 8-char
// content hash (…/dave-bio-CWFFYoTb.webp), so try the exact file name first,
// then the name with the hash stripped.
export function imageSize(src: string): { width: number; height: number } | undefined {
  const file = src.split("?")[0].split("/").pop() ?? ""
  return imageDimensions[file] ?? imageDimensions[file.replace(/-[\w-]{8}(\.\w+)$/, "$1")]
}
