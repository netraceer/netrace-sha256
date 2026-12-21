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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/[0.1] bg-[#18191c]/95 shadow-2xl shadow-black/60 backdrop-blur-xl">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-white/[0.08] bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-medium text-neutral-300">
              Gen {item.genNumber}
            </span>
            <h2 className="text-sm font-medium text-[#ececec]">{item.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={item.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:border-white/[0.16] hover:bg-white/[0.09] hover:text-white"
            >
              Repo ↗
            </a>
            <a
              href={item.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-neutral-300 transition-colors hover:border-white/[0.16] hover:bg-white/[0.09] hover:text-white"
            >
              Open in New Tab ↗
            </a>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-white/[0.1] bg-white/[0.08] px-3.5 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:bg-white/[0.15] hover:text-white"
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
