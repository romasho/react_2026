import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({ component: AboutPage });

function AboutPage() {
  return (
    <main>
      <h1>About</h1>
      <p>
        Роман Шоломицкий (<a href="https://github.com/romasho">@romasho</a>) built this app for the{' '}
        <a href="https://rs.school/courses/reactjs">RS School React course</a>.
      </p>
    </main>
  );
}
