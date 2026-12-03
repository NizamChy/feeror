/**
 * next/image loader that resizes at the image's own CDN instead of Vercel's
 * Image Optimization (which has a small monthly quota on the free plan).
 *
 * - Unsplash: sets w (and scales h to keep the crop's aspect ratio), q, auto=format.
 * - Cloudinary: inserts f_auto,q_auto,w_<width> after /upload/.
 * - Anything else (local SVG placeholders, unknown hosts): served as-is.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    const p = url.searchParams;
    const w = Number(p.get("w"));
    const h = Number(p.get("h"));
    if (w > 0 && h > 0) p.set("h", String(Math.round((h / w) * width)));
    p.set("w", String(width));
    p.set("q", String(quality ?? 75));
    p.set("auto", "format");
    return url.toString();
  }
  if (src.startsWith("https://res.cloudinary.com/") && src.includes("/upload/")) {
    return src.replace("/upload/", `/upload/f_auto,q_${quality ?? "auto"},w_${width},c_limit/`);
  }
  // Static files ignore the query; it only tells Next the loader honours width.
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
