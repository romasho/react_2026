import { createRootRoute, Link, Outlet } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFoundPage,
});

function NotFoundPage() {
  return (
    <main>
      <h1>404 — Page not found</h1>
      <Link to="/">Back to home</Link>
    </main>
  );
}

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
