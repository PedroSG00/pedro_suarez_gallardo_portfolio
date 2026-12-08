'use client';

type Props = {
  id: string;
  index: string;
  label: string;
};

export default function SectionHeading({ id, index, label }: Props) {
  if (!id || !label) {
    return null;
  }

  const number = `${index} /`;

  return (
    <h2 id={id} tabIndex={-1} data-section-heading className="mb-4 flex items-baseline gap-3 border-b-(length:--line-width) border-line pt-8 pb-2 text-meta uppercase sm:gap-4 sm:pt-12">
      <span aria-hidden="true" className="shrink-0 text-ink-muted">{number}</span>{' '}
      <span className="min-w-0 font-emphasis wrap-anywhere">{label}</span>
    </h2>
  );
}
