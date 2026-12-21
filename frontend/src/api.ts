export interface FeedItem {
  lineageId: string;
  generationId: string;
  genNumber: number;
  title: string;
  repoUrl: string;
  demoUrl: string;
  createdAt: string;
}

export interface CreateLineagePayload {
  title: string;
  repoUrl: string;
  demoUrl: string;
}

export type FieldErrors = Partial<Record<keyof CreateLineagePayload, string[]>>;

interface ApiErrorBody {
  error?: string;
  details?: FieldErrors;
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldErrors;

  constructor(message: string, status: number, fieldErrors: FieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseError(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as ApiErrorBody;
    return new ApiError(
      body.error ?? `Request failed with status ${res.status}`,
      res.status,
      body.details ?? {},
    );
  } catch {
    return new ApiError(`Request failed with status ${res.status}`, res.status);
  }
}

export async function fetchFeed(signal?: AbortSignal): Promise<FeedItem[]> {
  const res = await fetch('/api/feed', { signal });
  if (!res.ok) {
    throw await parseError(res);
  }
  const data = (await res.json()) as { items: FeedItem[] };
  return data.items;
}

export async function createLineage(payload: CreateLineagePayload): Promise<FeedItem> {
  const res = await fetch('/api/lineages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  return (await res.json()) as FeedItem;
}
