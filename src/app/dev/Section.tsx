import type { ReactNode } from 'react';

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-10">
      <h2 className="mb-6 text-[2rem] font-medium tracking-[-0.04em]">{title}</h2>
      {children}
    </section>
  );
}
