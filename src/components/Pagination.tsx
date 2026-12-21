import { Link } from '@tanstack/react-router';
import type { CharactersRequest } from '../characters';

export function Pagination({ page, search, pages }: CharactersRequest & { pages: number }) {
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
  function link(target: number, label: string = String(target)) {
    const disabled = target < 1 || target > pages;
    const title = label === '←' ? 'Previous page' : label === '→' ? 'Next page' : 'Page ' + target;
    return disabled ? (
      <button disabled aria-label={title}>
        {label}
      </button>
    ) : (
      <Link
        key={target}
        to="/"
        search={{ page: target, search }}
        aria-label={title}
        activeProps={{}}
        aria-current={target === page ? 'page' : undefined}
      >
        {label}
      </Link>
    );
  }
  const end = start + numbers.length - 1;
  return (
    <nav className="pagination" aria-label="Pagination">
      {link(page - 1, '←')}
      {start > 1 && link(1)}
      {start > 2 && <span aria-hidden="true">…</span>}
      {numbers.map((n) => link(n))}
      {end < pages - 1 && <span aria-hidden="true">…</span>}
      {end < pages && link(pages)}
      {link(page + 1, '→')}
    </nav>
  );
}
