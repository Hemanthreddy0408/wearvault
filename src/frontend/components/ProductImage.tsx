import Image from "next/image";

/** next/image for photos (Cloudinary/uploads); SVG placeholders are served as-is. */
export function ProductImage({ src, alt, sizes, priority, className }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      unoptimized={src.endsWith(".svg") || src.startsWith("/uploads/")}
      className={className ?? "object-cover"}
    />
  );
}
