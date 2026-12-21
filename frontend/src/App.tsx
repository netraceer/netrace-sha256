import { useCallback, useEffect, useState } from 'react';
import { fetchFeed, type FeedItem } from './api';
import { FeedCard } from './components/FeedCard';
import { PlayModal } from './components/PlayModal';
import { SubmitDrawer } from './components/SubmitDrawer';

export function App() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDemo, setActiveDemo] = useState<FeedItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadFeed = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const feedItems = await fetchFeed(signal);
      setItems(feedItems);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setError(err instanceof Error ? err.message : 'Failed to load feed');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadFeed(controller.signal);
    return () => controller.abort();
  }, [loadFeed]);

  function handleCreated(created: FeedItem) {
    setItems((prev) => [created, ...prev]);
    setDrawerOpen(false);
  }

  return (
    <div className="min-h-screen text-[#e3e3e3]">
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#111112]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <div className="flex items-baseline gap-3">
            <span className="text-lg font-semibold tracking-tight text-[#f0f0f0]">netrace</span>
            <span className="hidden text-xs text-neutral-400 sm:inline">
              Live playable project lineages
            </span>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="cursor-pointer rounded-full bg-[#3b5ee8] px-4 py-2 text-sm font-medium text-white shadow-sm shadow-[#3b5ee8]/25 transition-colors hover:bg-[#4b6cf0]"
          >
            + Submit Project
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="h-44 animate-pulse rounded-3xl border border-white/[0.06] bg-[#1c1d20]/60"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-400/25 bg-[#1c1d20]/80 p-8 text-center backdrop-blur-md">
            <p className="text-sm text-red-200">{error}</p>
            <button
              type="button"
              onClick={() => void loadFeed()}
              className="mt-4 cursor-pointer rounded-full border border-white/[0.1] bg-white/[0.06] px-4 py-1.5 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="rounded-3xl border border-white/[0.08] bg-[#1c1d20]/65 p-14 text-center backdrop-blur-md">
            <p className="text-sm text-neutral-400">No projects yet — submit Gen 1</p>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="mt-5 cursor-pointer rounded-full bg-[#3b5ee8] px-5 py-2 text-sm font-medium text-white shadow-sm shadow-[#3b5ee8]/25 transition-colors hover:bg-[#4b6cf0]"
            >
              + Submit Project
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <section aria-label="Project feed">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <FeedCard key={item.lineageId} item={item} onPlay={setActiveDemo} />
              ))}
            </div>
          </section>
        )}
      </main>

      {activeDemo && <PlayModal item={activeDemo} onClose={() => setActiveDemo(null)} />}

      {drawerOpen && (
        <SubmitDrawer onClose={() => setDrawerOpen(false)} onCreated={handleCreated} />
      )}
    </div>
  );
}
