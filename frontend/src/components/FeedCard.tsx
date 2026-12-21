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
    <article className="group flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#1c1d20]/75 p-5 shadow-lg shadow-black/25 backdrop-blur-md transition-all duration-200 hover:border-white/[0.15] hover:bg-[#222327]/85">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-medium text-neutral-300">
            Gen {item.genNumber}
          </span>
          <span className="truncate font-mono text-xs text-neutral-500">
            {formatDemoSource(item.demoUrl)}
          </span>
        </div>

        <h2 className="mt-4 text-[17px] font-medium tracking-tight text-[#ececec]">
          {item.title}
        </h2>
      </div>

      <div className="mt-7 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onPlay(item)}
          className="flex-1 cursor-pointer rounded-full bg-[#3b5ee8] px-4 py-2 text-sm font-medium text-white shadow-sm shadow-[#3b5ee8]/25 transition-colors hover:bg-[#4b6cf0]"
        >
          Play
        </button>
        <a
          href={item.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/[0.09] bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-neutral-300 transition-colors hover:border-white/[0.18] hover:bg-white/[0.08] hover:text-white"
        >
          Repo ↗
        </a>
      </div>
    </article>
  );
}
