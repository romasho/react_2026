import {
  createFileRoute,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { getCharacterById, HttpError } from '../characters';

import { CharacterDetails } from '../components/CharacterDetails';
import {
  CharacterPending,
  CharacterError,
  CharacterNotFound,
} from '../components/CharacterDetailsStates';

export const Route = createFileRoute('/_characters/$id')({
  params: {
    parse: (params) => {
      const id = Number(params.id);
      if (!Number.isSafeInteger(id) || id <= 0 || String(id) !== params.id) {
        return false;
      }
      return { id };
    },
    stringify: ({ id }) => ({ id: String(id) }),
  },
  loader: async ({ params, abortController }) => {
    try {
      return await getCharacterById(params.id, abortController.signal);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) throw notFound();
      throw error;
    }
  },
  staleTime: 30000,
  pendingMs: 0,
  pendingMinMs: 0,
  pendingComponent: CharacterPending,
  errorComponent: CharacterRouteError,
  notFoundComponent: CharacterNotFound,
  component: CharacterRoute,
});

function CharacterRouteError({ error }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <CharacterError
      error={error}
      onRetry={() => void router.invalidate({ filter: (match) => match.routeId === Route.id })}
    />
  );
}

function CharacterRoute() {
  const character = Route.useLoaderData();
  return <CharacterDetails character={character} />;
}
