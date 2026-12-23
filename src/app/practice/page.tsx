import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { browse, datasetSummary, isArchiveConfigured, metadataForFile, type PracticeSet } from "@/lib/practice";

export const metadata: Metadata = {
  title: "Practice archive",
  robots: { index: false, follow: false },
};

// Read the archive per request, and let the route block until the data is ready.
export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function queryHref(params: { set: PracticeSet; dir: string; page?: number; view?: string }) {
  const query = new URLSearchParams({ set: params.set });
  if (params.dir) query.set("dir", params.dir);
  if (params.page && params.page > 1) query.set("page", String(params.page));
  if (params.view) query.set("view", params.view);
  return `/practice?${query.toString()}`;
}

function imageHref(set: PracticeSet, relFile: string) {
  return `/practice/image?set=${set}&path=${encodeURIComponent(relFile)}`;
}

function DatasetOverview({ set }: { set: PracticeSet }) {
  const summary = datasetSummary();

  return (
    <div className="mt-10 flex flex-col gap-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[28px] border border-white/10 bg-secondary/50 p-6">
          <p className="font-display text-4xl font-bold">{summary.shoes.toLocaleString()}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-zinc-500">Shoes with metadata</p>
        </div>
        <div className="rounded-[28px] border border-white/10 bg-secondary/50 p-6">
          <p className="font-display text-4xl font-bold">{summary.pairs.length}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-zinc-500">Top subcategories below</p>
        </div>
        <div className="rounded-[28px] border border-white/10 bg-secondary/50 p-6">
          <p className="font-display text-4xl font-bold">{summary.genders.length}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-zinc-500">Gender labels</p>
        </div>
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Most common subcategories</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summary.pairs.map((pair) => (
            <Link
              key={`${pair.category}/${pair.subCategory}`}
              href={queryHref({ set, dir: `${pair.category}/${pair.subCategory}` })}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-secondary/50 px-5 py-4 text-sm transition-colors hover:border-accent/50"
            >
              <span>
                <span className="text-zinc-500">{pair.category} / </span>
                <span className="text-zinc-100">{pair.subCategory}</span>
              </span>
              <span className="text-zinc-400">{pair.count.toLocaleString()}</span>
            </Link>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Gender labels</p>
        <p className="mt-4 text-sm text-zinc-300">
          {summary.genders.map(([gender, count]) => `${gender} (${count.toLocaleString()})`).join(" · ")}
        </p>
      </div>
    </div>
  );
}

export default async function PracticePage({ searchParams }: { searchParams: SearchParams }) {
  // Local practice only. Nothing here is served in production builds.
  if (process.env.NODE_ENV !== "development") notFound();
  await connection();

  if (!isArchiveConfigured()) {
    return (
      <section className="mx-auto max-w-3xl px-4 pb-24 pt-40 sm:px-8">
        <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Practice archive</p>
        <p className="mt-6 text-zinc-300">
          Set <code>ZAPPOS_ARCHIVE_DIR</code> in <code>.env.local</code> to the extracted archive folder, then restart
          the dev server.
        </p>
      </section>
    );
  }

  const params = await searchParams;
  const set: PracticeSet = first(params.set) === "full" ? "full" : "square";
  const dir = (first(params.dir) ?? "").replace(/^\/+|\/+$/g, "");
  const page = Number(first(params.page)) || 1;
  const view = first(params.view);

  const listing = browse(set, dir, page);
  if (!listing) notFound();

  const segments = dir ? dir.split("/") : [];
  const meta = view ? metadataForFile(view) : null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-40 sm:px-8">
      <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Practice archive</p>
      <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">UT Zappos50K</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400">
        Local practice only. This dataset is for non-commercial use, and these images are not part of the storefront.
      </p>

      <div className="mt-8 flex gap-3 text-sm">
        {(["square", "full"] as const).map((option) => (
          <Link
            key={option}
            href={queryHref({ set: option, dir: "" })}
            className={`rounded-full border px-4 py-2 ${
              option === set ? "border-accent bg-accent text-primary" : "border-white/15 text-zinc-300 hover:border-white/40"
            }`}
          >
            {option === "square" ? "Square set" : "Full set"}
          </Link>
        ))}
      </div>

      <nav aria-label="Folder path" className="mt-8 flex flex-wrap gap-2 text-sm text-zinc-400">
        <Link href={queryHref({ set, dir: "" })} className="hover:text-white">
          root
        </Link>
        {segments.map((segment, index) => {
          const folderPath = segments.slice(0, index + 1).join("/");
          return (
            <span key={folderPath} className="flex gap-2">
              <span>/</span>
              <Link href={queryHref({ set, dir: folderPath })} className="hover:text-white">
                {segment}
              </Link>
            </span>
          );
        })}
      </nav>

      {!dir && !view && <DatasetOverview set={set} />}

      {view && (
        <div className="mt-10 grid gap-8 rounded-[28px] border border-white/10 bg-secondary/50 p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:p-10">
          <Image
            src={imageHref(set, view)}
            alt={view}
            width={544}
            height={408}
            unoptimized
            className="h-auto w-full rounded-2xl bg-white object-contain"
          />
          <div className="flex flex-col gap-4">
            <p className="break-all font-mono text-xs text-zinc-500">{view}</p>
            {meta ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {Object.entries(meta).map(([key, value]) => (
                  <div key={key} className="contents">
                    <dt className="text-zinc-500">{key}</dt>
                    <dd className="text-zinc-200">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-zinc-400">No metadata row found for this image.</p>
            )}
            <Link href={queryHref({ set, dir: view.split("/").slice(0, -1).join("/"), page })} className="mt-auto text-sm text-accent hover:underline">
              Close
            </Link>
          </div>
        </div>
      )}

      {listing.folders.length > 0 && (
        <div className="mt-10 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {listing.folders.map((folder) => (
            <Link
              key={folder}
              href={queryHref({ set, dir: dir ? `${dir}/${folder}` : folder })}
              className="rounded-2xl border border-white/10 bg-secondary/50 px-5 py-4 text-sm text-zinc-200 transition-colors hover:border-accent/50"
            >
              {folder}
            </Link>
          ))}
        </div>
      )}

      <p className="mt-10 text-xs uppercase tracking-[0.25em] text-zinc-500">
        {listing.total} images · page {listing.page} of {listing.pages}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {listing.images.map((name) => {
          const relFile = dir ? `${dir}/${name}` : name;
          return (
            <Link
              key={relFile}
              href={queryHref({ set, dir, page: listing.page, view: relFile })}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white transition-transform hover:-translate-y-1"
            >
              <Image
                src={imageHref(set, relFile)}
                alt={name}
                width={136}
                height={102}
                unoptimized
                loading="lazy"
                className="h-auto w-full"
              />
            </Link>
          );
        })}
      </div>

      {listing.pages > 1 && (
        <div className="mt-10 flex items-center justify-between text-sm">
          {listing.page > 1 ? (
            <Link href={queryHref({ set, dir, page: listing.page - 1 })} className="text-zinc-300 hover:text-white">
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          {listing.page < listing.pages ? (
            <Link href={queryHref({ set, dir, page: listing.page + 1 })} className="text-zinc-300 hover:text-white">
              Next →
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </section>
  );
}
