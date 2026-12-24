import { supabase } from "../../lib/supabase";

export const MAX_PRODUCT_IMAGES = 5;

const BUCKET = "images";
const PUBLIC_PREFIX = `/storage/v1/object/public/${BUCKET}/`;

/** Removes product files from storage, skipping any that a product still uses. */
export async function deleteUnusedProductImages(urls: string[]) {
  const candidates = [...new Set(urls)].filter((url) =>
    url.includes(`${PUBLIC_PREFIX}product/`)
  );
  if (candidates.length === 0) return;

  const [covers, extras] = await Promise.all([
    supabase.from("products").select("image_url").in("image_url", candidates),
    supabase.from("product_images").select("image_url").in("image_url", candidates),
  ]);

  // If usage can't be checked, keep the files
  if (covers.error || extras.error) return;

  const used = new Set([...covers.data, ...extras.data].map((row) => row.image_url));
  const paths = candidates
    .filter((url) => !used.has(url))
    .map((url) => url.split(PUBLIC_PREFIX)[1]);
  if (paths.length === 0) return;

  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error) console.error("Image cleanup failed:", error);
}
