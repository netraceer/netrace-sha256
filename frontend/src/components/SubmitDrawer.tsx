import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, createLineage, type FeedItem, type FieldErrors } from '../api';

interface SubmitDrawerProps {
  onClose: () => void;
  onCreated: (item: FeedItem) => void;
}

export function SubmitDrawer({ onClose, onCreated }: SubmitDrawerProps) {
  const [title, setTitle] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const created = await createLineage({ title, repoUrl, demoUrl });
      onCreated(created);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        if (Object.keys(err.fieldErrors).length === 0) {
          setFormError(err.message);
        }
      } else {
        setFormError('Could not reach the API. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Submit Gen 1 Project"
      className="fixed inset-0 z-50 flex justify-end bg-black/65 p-3 backdrop-blur-md sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col rounded-3xl border border-white/[0.1] bg-[#1a1b1e]/95 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
              New Lineage
            </p>
            <h2 className="mt-0.5 text-lg font-medium text-[#ececec]">Submit Gen 1 Project</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="cursor-pointer rounded-full border border-white/[0.08] bg-white/[0.05] px-3 py-1 text-xs font-medium text-neutral-300 transition-colors hover:bg-white/[0.1] hover:text-white disabled:opacity-50"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-1 flex-col gap-5">
          {formError && (
            <div className="rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="project-title" className="block text-sm font-medium text-neutral-200">
              Title
            </label>
            <input
              id="project-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Neon Tunnel"
              required
              className="mt-2 w-full rounded-2xl border border-white/[0.09] bg-[#242529]/80 px-4 py-2.5 text-sm text-[#ececec] placeholder:text-neutral-500 transition-colors focus:border-[#4b6cf0]/70 focus:bg-[#27282d] focus:outline-none"
            />
            {fieldErrors.title?.[0] && (
              <p className="mt-1.5 text-xs text-red-300">{fieldErrors.title[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="repo-url" className="block text-sm font-medium text-neutral-200">
              Repository URL
            </label>
            <input
              id="repo-url"
              type="text"
              inputMode="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/example/neon-tunnel"
              required
              className="mt-2 w-full rounded-2xl border border-white/[0.09] bg-[#242529]/80 px-4 py-2.5 text-sm text-[#ececec] placeholder:text-neutral-500 transition-colors focus:border-[#4b6cf0]/70 focus:bg-[#27282d] focus:outline-none"
            />
            {fieldErrors.repoUrl?.[0] && (
              <p className="mt-1.5 text-xs text-red-300">{fieldErrors.repoUrl[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="demo-url" className="block text-sm font-medium text-neutral-200">
              Live Demo URL
            </label>
            <input
              id="demo-url"
              type="text"
              inputMode="url"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://example.github.io/neon-tunnel/"
              required
              className="mt-2 w-full rounded-2xl border border-white/[0.09] bg-[#242529]/80 px-4 py-2.5 text-sm text-[#ececec] placeholder:text-neutral-500 transition-colors focus:border-[#4b6cf0]/70 focus:bg-[#27282d] focus:outline-none"
            />
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              Accepts{' '}
              <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11px] text-neutral-300">
                https://
              </code>
              ,{' '}
              <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11px] text-neutral-300">
                http://localhost
              </code>
              , or{' '}
              <code className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-mono text-[11px] text-neutral-300">
                /demos/&lt;slug&gt;.html
              </code>
              .
            </p>
            {fieldErrors.demoUrl?.[0] && (
              <p className="mt-1.5 text-xs text-red-300">{fieldErrors.demoUrl[0]}</p>
            )}
          </div>

          <div className="mt-auto flex items-center justify-end gap-2.5 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-2 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/[0.09] hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-full bg-[#3b5ee8] px-5 py-2 text-sm font-medium text-white shadow-sm shadow-[#3b5ee8]/25 transition-colors hover:bg-[#4b6cf0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Gen 1'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
