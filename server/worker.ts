import { handleScrapeLinkedIn, type ScrapeRequestBody } from './scrapeHandler.ts';

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv {
  ASSETS: AssetsFetcher;
}

const MAX_BODY_BYTES = 6 * 1024 * 1024;

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/scrape-linkedin') {
      if (request.method !== 'POST') {
        return Response.json({ error: 'Method not allowed.' }, { status: 405 });
      }

      const contentLength = Number(request.headers.get('content-length') || '0');
      if (contentLength > MAX_BODY_BYTES) {
        return Response.json({ error: 'Request payload too large (max 6 MB).' }, { status: 413 });
      }

      let body: ScrapeRequestBody;
      try {
        body = (await request.json()) as ScrapeRequestBody;
      } catch {
        return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
      }

      const result = await handleScrapeLinkedIn(body);
      return Response.json(result.body, { status: result.status });
    }

    return env.ASSETS.fetch(request);
  },
};
