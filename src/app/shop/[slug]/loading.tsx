export default function Loading() {
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-24 pt-28 sm:px-8 lg:grid-cols-2">
      <div className="h-[420px] animate-pulse rounded-3xl bg-zinc-900 sm:h-[560px]" />
      <div className="flex flex-col gap-6">
        <div className="h-4 w-32 animate-pulse rounded bg-zinc-800" />
        <div className="h-12 w-3/4 animate-pulse rounded bg-zinc-800" />
        <div className="h-24 animate-pulse rounded bg-zinc-900" />
      </div>
    </section>
  );
}
