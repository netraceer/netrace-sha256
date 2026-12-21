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
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-cyan-400">New Lineage</p>
            <h2 className="mt-0.5 text-lg font-semibold text-zinc-100">Submit Gen 1 Project</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="cursor-pointer border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 disabled:opacity-50"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-1 flex-col gap-5">
          {formError && (
            <div className="border border-red-500/40 bg-red-950/50 px-3 py-2 text-sm text-red-200">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="project-title" className="block text-sm font-medium text-zinc-200">
              Title
            </label>
            <input
              id="project-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Neon Tunnel"
              required
              className="mt-1.5 w-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 focus:outline-none"
            />
            {fieldErrors.title?.[0] && (
              <p className="mt-1 text-xs text-red-400">{fieldErrors.title[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="repo-url" className="block text-sm font-medium text-zinc-200">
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
              className="mt-1.5 w-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 focus:outline-none"
            />
            {fieldErrors.repoUrl?.[0] && (
              <p className="mt-1 text-xs text-red-400">{fieldErrors.repoUrl[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="demo-url" className="block text-sm font-medium text-zinc-200">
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
              className="mt-1.5 w-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-400 focus:outline-none"
            />
            <p className="mt-1 text-xs text-zinc-500">
              Accepts <code className="text-zinc-400">https://</code>,{' '}
              <code className="text-zinc-400">http://localhost</code>, or{' '}
              <code className="text-zinc-400">/demos/&lt;slug&gt;.html</code>.
            </p>
            {fieldErrors.demoUrl?.[0] && (
              <p className="mt-1 text-xs text-red-400">{fieldErrors.demoUrl[0]}</p>
            )}
          </div>

          <div className="mt-auto flex items-center justify-end gap-2 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:border-zinc-500 hover:text-zinc-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer bg-cyan-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Gen 1'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
