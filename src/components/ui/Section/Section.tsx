'use client';

import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  id?: string;
  labelledBy?: string;
};

export default function Section({ children, id, labelledBy }: Props) {
  if (!children) {
    return null;
  }

  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className="relative mx-auto max-w-[calc(var(--grid-max-width)+2*var(--grid-gutter))] px-(--grid-gutter)"
    >
      {children}
    </section>
  );
}
