'use client';

export type NavItem = {
  href: string;
  label: string;
};

type Props = {
  items: NavItem[];
  ariaLabel: string;
  onNavigate?: () => void;
  inline?: boolean;
};

export default function NavLinks({ items, ariaLabel, onNavigate, inline = false }: Props) {
  if (items.length === 0) {
    return null;
  }

  const handleClick = () => {
    onNavigate?.();
  };

  return (
    <ul aria-label={ariaLabel} className={inline ? 'flex flex-wrap items-center justify-center' : 'grid divide-y divide-line'}>
      {items
        .filter((item) => item.href && item.label)
        .map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              onClick={handleClick}
              className={`flex min-h-11 items-center text-meta underline-offset-4 hover:bg-ink hover:text-surface hover:underline ${
                inline ? 'px-2 lg:px-4' : 'px-2 py-2 font-emphasis'
              }`}
            >
              {item.label}
            </a>
          </li>
        ))}
    </ul>
  );
}
