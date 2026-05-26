/** Decode path param and normalize for consistent DB lookup (NFKC). */
export function normalizeArticleSlug(slug: string): string {
  try {
    return decodeURIComponent(slug).normalize("NFKC").trim();
  } catch {
    return slug.normalize("NFKC").trim();
  }
}
