import type { Character } from '../characters';
import { CharacterCard } from './CharacterCard';

export function CharacterList({ characters }: { characters: Character[] }) {
  return (
    <ul className="characters">
      {characters.map((character) => (
        <CharacterCard key={character.id} character={character} />
      ))}
    </ul>
  );
}
