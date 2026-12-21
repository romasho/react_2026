import { createRootRoute, Link, Outlet } from '@tanstack/react-router';

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  return (
    <>
      <header>
        <nav aria-label="Main">
          <Link to="/" activeOptions={{ exact: true }}>
            Home
          </Link>{' '}
          <Link to="/about">About</Link>
        </nav>
      </header>
      <Outlet />
    </>
  );
}
