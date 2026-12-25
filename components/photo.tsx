import Image from "next/image";

export function Photo({ src, alt, sizes, preload }: { src: string; alt: string; sizes: string; preload?: boolean }) {
  return <Image className="ph" src={src} alt={alt} width={1000} height={1000} sizes={sizes} preload={preload} />;
}
