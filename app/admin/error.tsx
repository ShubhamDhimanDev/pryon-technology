"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-5 py-24 text-center">
      <h1 className="text-2xl font-semibold">The admin panel could not load</h1>
      <p className="mt-3 text-slate">
        Try again. If it keeps failing, check that the database is running and DATABASE_URL is correct, and look in the server log.
      </p>
      <button type="button" onClick={reset} className="mt-6 h-10 rounded-full bg-navy px-6 text-sm font-semibold text-white">
        Try again
      </button>
    </main>
  );
}
