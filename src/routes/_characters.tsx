import { createFileRoute, useRouter } from '@tanstack/react-router';
import { getCharacters, validateSearch } from '../characters';
import { CharactersPage } from '../App';

export const Route = createFileRoute('/_characters')({
  validateSearch,
  loaderDeps: ({ search: { page = 1, search } }) => ({ page, search }),
  loader: ({ deps, abortController }) => getCharacters(deps, abortController.signal),
  staleTime: 30000,
  pendingMs: 0,
  pendingMinMs: 0,
  pendingComponent: () => (
    <main>
      <output>Loading characters…</output>
    </main>
  ),
  errorComponent: CharactersError,
  component: CharactersRoute,
});

function CharactersError() {
  const router = useRouter();
  return (
    <main>
      <p role="alert">Could not load characters.</p>
      <button onClick={() => void router.invalidate()}>Retry</button>
    </main>
  );
}

function CharactersRoute() {
  const data = Route.useLoaderData();
  const { page = 1, search } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <CharactersPage
      data={data}
      page={page}
      search={search}
      onSearch={(value) => void navigate({ search: { page: 1, search: value || undefined } })}
    />
  );
}
