import type { ContentPage } from '../model/schemas';

/** Text from the API. It is always shown as plain text. */
export function TextSections({ sections }: Pick<ContentPage, 'sections'>) {
  return sections.map(({ heading, paragraphs }, index) => (
    <section key={heading ?? index} className="mb-10 last:mb-0">
      {heading && (
        <h2 className="mb-3 text-section leading-tight font-medium tracking-[-0.035em]">
          {heading}
        </h2>
      )}
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="mt-3 max-w-[34em] text-xl leading-[1.4] first:mt-0">
          {paragraph}
        </p>
      ))}
    </section>
  ));
}
