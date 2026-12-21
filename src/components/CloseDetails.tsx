import { Link } from '@tanstack/react-router';

export function CloseDetails() {
  return (
    <Link to="/" search={true}>
      Close details
    </Link>
  );
}
