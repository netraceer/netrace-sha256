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
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xl font-bold tracking-tight text-cyan-400">
              netrace
            </span>
            <span className="hidden text-xs text-zinc-500 sm:inline">
              Live playable project lineages
            </span>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="cursor-pointer bg-cyan-400 px-3.5 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-cyan-300"
          >
            + Submit Project
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="h-40 animate-pulse border border-zinc-800 bg-zinc-900/50"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="border border-red-500/40 bg-red-950/40 p-6 text-center">
            <p className="text-sm text-red-200">{error}</p>
            <button
              type="button"
              onClick={() => void loadFeed()}
              className="mt-4 cursor-pointer border border-red-400/50 px-4 py-1.5 text-sm text-red-100 hover:bg-red-900/50"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="border border-dashed border-zinc-800 p-12 text-center">
            <p className="text-sm text-zinc-400">No projects yet — submit Gen 1</p>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="mt-4 cursor-pointer bg-cyan-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-cyan-300"
            >
              + Submit Project
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <section aria-label="Project feed">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
