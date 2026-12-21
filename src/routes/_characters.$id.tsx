import {
  createFileRoute,
  Link,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { getCharacterById, HttpError } from '../characters';

class InvalidCharacterIdError extends Error {}

export const Route = createFileRoute('/_characters/$id')({
  loader: async ({ params, abortController }) => {
    const id = Number(params.id);
    if (!Number.isSafeInteger(id) || id <= 0 || String(id) !== params.id) {
      throw new InvalidCharacterIdError('Invalid character ID');
    }
    try {
      return await getCharacterById(id, abortController.signal);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) throw notFound();
      throw error;
    }
  },
  staleTime: 30000,
  pendingMs: 0,
  pendingMinMs: 0,
  pendingComponent: () => (
    <aside>
      <output>Loading character…</output>
      <CloseDetails />
    </aside>
  ),
  errorComponent: CharacterError,
  notFoundComponent: () => <DetailsMessage message="Character not found." />,
  component: CharacterDetails,
});

function CloseDetails() {
  return (
    <Link to="/" search={true}>
      Close details
    </Link>
  );
}

function DetailsMessage({ message }: { message: string }) {
  return (
    <aside>
      <p role="alert">{message}</p>
      <CloseDetails />
    </aside>
  );
}

function CharacterError({ error }: ErrorComponentProps) {
  const router = useRouter();
  if (error instanceof InvalidCharacterIdError) {
    return <DetailsMessage message="Invalid character ID." />;
  }
  return (
    <aside>
      <p role="alert">
        {error instanceof HttpError && error.status >= 500
          ? 'Server error. Could not load character.'
          : 'Could not load character.'}
      </p>
      <button
        onClick={() => void router.invalidate({ filter: (match) => match.routeId === Route.id })}
      >
        Retry
      </button>{' '}
      <CloseDetails />
    </aside>
  );
}

function CharacterDetails() {
  const character = Route.useLoaderData();
  return (
    <aside>
      <CloseDetails />
      <h2>{character.name}</h2>
      <img src={character.image} alt="" width="200" height="200" />
      <p>
        {character.status} · {character.species} · {character.gender}
      </p>
      <p>Type: {character.type || 'Unknown'}</p>
      <p>Origin: {character.origin.name}</p>
      <p>Location: {character.location.name}</p>
      <p>Episodes: {character.episode.length}</p>
    </aside>
  );
}
