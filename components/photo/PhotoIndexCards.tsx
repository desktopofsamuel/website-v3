import Image from "next/image";
import Link from "@/components/AppLink";

const FALLBACK_IMAGE = "/static/2024-photo-of-year.jpg";

export type PhotoIndexItem = {
  slug: string;
  title: string;
  cover?: string | null;
};

function Cover({
  src,
  alt,
  sizes,
  className,
  priority,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={`object-cover ${className ?? ""}`}
      priority={priority}
    />
  );
}

export function PhotoIndexCards({ photos }: { photos: PhotoIndexItem[] }) {
  return (
    <div className="px-page pb-20 md:pb-40">
      <div className="mx-auto w-full max-w-[32rem] flex flex-col gap-20 md:gap-40">
        {photos.map((post, index) => (
          <Link
            href={`/photo/${post.slug}/`}
            key={post.slug}
            className="group block text-center no-underline"
          >
            <div className="relative w-full aspect-[3/4] overflow-hidden bg-muted">
              <Cover
                src={post.cover || FALLBACK_IMAGE}
                alt={post.title}
                sizes="(max-width: 768px) 100vw, 32rem"
                priority={index < 2}
              />
            </div>
            <h2 className="mt-6 font-heading text-[20px] md:text-[30px] text-foreground">
              {post.title}
            </h2>
          </Link>
        ))}
      </div>
    </div>
  );
}
