export interface Character {
  id: number;
  name: string;
  image: string;
  status: string;
  species: string;
  gender: string;
  location: { name: string };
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
