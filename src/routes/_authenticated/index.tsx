import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/")({
  component: Home,
});

function Home() {
  return (
    <main className="page">
      <h1>Home</h1>
      <section className="card state">
        <h2>Start with your bank accounts</h2>
        <p>Add the bank accounts your money comes out of.</p>
        <Link to="/bank-accounts" className="button button-primary">
          Go to bank accounts
        </Link>
      </section>
    </main>
  );
}
