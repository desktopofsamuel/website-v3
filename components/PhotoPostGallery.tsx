import MDXContent from "@/components/mdx-components";
import Gallery, { GalleryImg } from "@/components/Gallery";
import type { LightboxItem } from "@/components/Lightbox";

type PhotoPostGalleryProps = {
  items: LightboxItem[];
  code: string;
};

export default function PhotoPostGallery({ items, code }: PhotoPostGalleryProps) {
  return (
    <Gallery items={items}>
      <MDXContent code={code} components={{ img: GalleryImg }} />
    </Gallery>
  );
}
