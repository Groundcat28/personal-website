/**
 * Prefix for files in /public. The site is served from a sub-path on GitHub
 * Pages (/personal-website), and plain URLs like "/images/a.jpg" would miss it.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const asset = (path: string) => (path.startsWith("/") ? `${BASE_PATH}${path}` : path);
