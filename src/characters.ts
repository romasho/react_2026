export interface Character {
  id: number;
  name: string;
  image: string;
  status: string;
  species: string;
  gender: string;
  location: { name: string };
}
export interface CharacterDetails extends Character {
  type: string;
  origin: { name: string };
  episode: string[];
  created: string;
}
export interface PaginationInfo {
  pages: number;
}
export interface CharactersResponse {
  info: PaginationInfo;
  results: Character[];
}
export interface CharactersSearch {
  page?: number;
  search?: string;
}
export interface CharactersRequest extends CharactersSearch {
  page: number;
}

export function validateSearch({ page, search }: Record<string, unknown>): CharactersSearch {
  return {
    page:
      page === undefined
        ? undefined
        : typeof page === 'number' && Number.isSafeInteger(page) && page > 0
          ? page
          : 1,
    search: typeof search === 'string' ? search.trim() || undefined : undefined,
  };
}

const endpoint = 'https://rickandmortyapi.com/api/character';
export async function getCharacters(
  { page, search }: CharactersRequest,
  signal: AbortSignal,
): Promise<CharactersResponse> {
  const url = new URL(endpoint);
  url.searchParams.set('page', String(page));
  if (search) url.searchParams.set('name', search);
  const response = await fetch(url, { signal });
  if (response.status === 404) return { info: { pages: 0 }, results: [] };
  if (!response.ok) throw new Error('Characters request failed (' + response.status + ')');
  return response.json();
}

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Character request failed (${status})`);
    this.status = status;
  }
}

export async function getCharacterById(id: number, signal: AbortSignal): Promise<CharacterDetails> {
  const response = await fetch(`${endpoint}/${id}`, { signal });
  if (!response.ok) throw new HttpError(response.status);
  const data: unknown = await response.json();
  if (!isCharacterDetails(data)) throw new Error('Invalid character response');
  return data;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCharacterDetails(value: unknown): value is CharacterDetails {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.image === 'string' &&
    typeof value.status === 'string' &&
    typeof value.species === 'string' &&
    typeof value.gender === 'string' &&
    isRecord(value.location) &&
    typeof value.location.name === 'string' &&
    typeof value.type === 'string' &&
    isRecord(value.origin) &&
    typeof value.origin.name === 'string' &&
    Array.isArray(value.episode) &&
    value.episode.every((url) => typeof url === 'string') &&
    typeof value.created === 'string'
  );
}
