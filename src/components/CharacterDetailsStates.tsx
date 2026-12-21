import { HttpError } from '../characters';
import { CloseDetails } from './CloseDetails';

export function CharacterPending() {
  return (
    <aside>
      <output>Loading character…</output>
      <CloseDetails />
    </aside>
  );
}

export function CharacterNotFound() {
  return (
    <aside>
      <p role="alert">Character not found.</p>
      <CloseDetails />
    </aside>
  );
}

export function CharacterError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <aside>
      <p role="alert">
        {error instanceof HttpError && error.status >= 500
          ? 'Server error. Could not load character.'
          : 'Could not load character.'}
      </p>
      <button onClick={onRetry}>Retry</button> <CloseDetails />
    </aside>
  );
}
