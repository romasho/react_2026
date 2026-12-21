import { Link, Outlet } from '@tanstack/react-router';
import type { CharactersRequest, CharactersResponse } from './characters';
import { CharacterList } from './components/CharacterList';
import { CharacterSearch } from './components/CharacterSearch';
import { Pagination } from './components/Pagination';
import './characters.css';

interface Props extends CharactersRequest {
  data: CharactersResponse;
  onSearch: (value: string) => void;
}

export function CharactersPage({ data, page, search, onSearch }: Props) {
  return (
    <main>
      <h1>Characters</h1>
      <CharacterSearch search={search} onSearch={onSearch} />
      <div className="characters-layout">
        <div>
          {data.results.length > 0 ? (
            <>
              <CharacterList characters={data.results} />
              <Pagination page={page} pages={data.info.pages} search={search} />
            </>
          ) : (
            <output>
              No characters found.
              {page > 1 && (
                <>
                  {' '}
                  <Link to="/" search={{ page: 1, search }}>
                    First page
                  </Link>
                </>
              )}
            </output>
          )}
        </div>
        <Outlet />
      </div>
    </main>
  );
}
