import { useEffect } from 'react';
import type { FeedItem } from '../api';

interface PlayModalProps {
  item: FeedItem;
  onClose: () => void;
}

export function PlayModal({ item, onClose }: PlayModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${item.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex h-[88vh] w-full max-w-6xl flex-col border border-zinc-700 bg-zinc-950 shadow-2xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="border border-cyan-500/40 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs font-medium text-cyan-300">
              Gen {item.genNumber}
            </span>
            <h2 className="text-base font-semibold text-zinc-100">{item.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={item.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
            >
              Repo ↗
            </a>
            <a
              href={item.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
            >
              Open in New Tab ↗
            </a>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-cyan-400 hover:text-cyan-300"
            >
              Close (Esc)
            </button>
          </div>
        </header>

        <div className="relative flex-1 bg-black">
          <iframe
            src={item.demoUrl}
            title={item.title}
            sandbox="allow-scripts allow-forms"
            referrerPolicy="no-referrer"
            className="h-full w-full border-0 bg-black"
          />
        </div>
      </div>
    </div>
  );
}
