/** Facts about the page for search engines, in the words of schema.org. */
export function StructuredData({ facts }: { facts: Record<string, unknown> }) {
  // The text comes from the API. Without "<" it can never close the script and add HTML.
  const text = JSON.stringify(facts).replaceAll('<', '\\u003c');
  return <script type="application/ld+json">{text}</script>;
}
