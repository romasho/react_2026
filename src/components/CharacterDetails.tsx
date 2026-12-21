import type { CharacterDetails as Character } from '../characters';
import { CloseDetails } from './CloseDetails';

export function CharacterDetails({ character }: { character: Character }) {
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
