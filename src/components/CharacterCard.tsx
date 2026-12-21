import { Link } from '@tanstack/react-router';
import type { Character } from '../characters';

export function CharacterCard({ character }: { character: Character }) {
  const { name, image, status, species, gender, location } = character;
  return (
    <li>
      <img src={image} alt="" width="300" height="300" loading="lazy" />
      <div>
        <h2>
          <Link to="/$id" params={{ id: String(character.id) }} search={true}>
            {name}
          </Link>
        </h2>
        <p>
          {status} · {species} · {gender}
        </p>
        <small>Location</small>
        <p>{location.name}</p>
      </div>
    </li>
  );
}
