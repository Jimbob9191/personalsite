/** Intrinsic pixel sizes of /public/images/carousel, so next/image can reserve space. */
const dims: Record<string, [number, number]> = {
  "/images/carousel/1.jpg": [3454, 4606],
  "/images/carousel/2.jpg": [2074, 2765],
  "/images/carousel/3.jpg": [2767, 2075],
  "/images/carousel/4.jpg": [2043, 2724],
  "/images/carousel/5.jpg": [1013, 1350],
  "/images/carousel/6.jpg": [6409, 8546],
  "/images/carousel/7.jpg": [3024, 4032],
  "/images/carousel/8.jpg": [1529, 2038],
  "/images/carousel/9.jpg": [3024, 4032],
  "/images/carousel/10.jpg": [1507, 2009],
  "/images/carousel/11.jpg": [1536, 2048],
  "/images/carousel/12.jpg": [2048, 1536],
  "/images/carousel/13.jpg": [1536, 2048],
  "/images/carousel/14.jpg": [4344, 5792],
  "/images/carousel/15.jpg": [6383, 8511],
  "/images/carousel/16.jpg": [6270, 8360],
  "/images/carousel/17.jpg": [6523, 8698],
  "/images/carousel/18.jpg": [6461, 8614],
};

/** Width and height for a photo. Falls back to 3:4 portrait. */
export function sizeOf(src: string): { width: number; height: number } {
  const [width, height] = dims[src] ?? [3, 4];
  return { width, height };
}
