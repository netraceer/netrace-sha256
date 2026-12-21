import type { FeedItem } from '../api';

interface FeedCardProps {
  item: FeedItem;
  onPlay: (item: FeedItem) => void;
}

function formatDemoSource(demoUrl: string): string {
  if (demoUrl.startsWith('/demos/')) {
    return 'local demo';
  }
  try {
    return new URL(demoUrl).host;
  } catch {
    return demoUrl;
  }
}

export function FeedCard({ item, onPlay }: FeedCardProps) {
  return (
    <article className="flex flex-col justify-between border border-zinc-800 bg-zinc-900/70 p-5 transition-colors hover:border-cyan-500/50">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs font-medium text-cyan-300">
            Gen {item.genNumber}
          </span>
          <span className="truncate font-mono text-xs text-zinc-500">
            {formatDemoSource(item.demoUrl)}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-semibold tracking-tight text-zinc-100">{item.title}</h2>
      </div>

      <div className="mt-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPlay(item)}
          className="flex-1 cursor-pointer bg-cyan-400 px-3 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-cyan-300"
        >
          Play
        </button>
        <a
          href={item.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="border border-zinc-700 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
        >
          Repo ↗
        </a>
      </div>
    </article>
  );
}
