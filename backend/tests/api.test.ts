import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Generation, Lineage, syncDatabase } from '../src/db/models.js';
import { SEED_PROJECTS, seedDatabase } from '../src/db/seed.js';
import { connectToDatabase, sequelize } from '../src/db/sequelize.js';

const app = createApp();

describe('netrace walking skeleton API', () => {
  beforeAll(async () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(sequelize.getDatabaseName()).toContain('test');
    await connectToDatabase();
    await syncDatabase();
  });

  beforeEach(async () => {
    await sequelize.query('TRUNCATE TABLE generations, lineages RESTART IDENTITY CASCADE');
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('GET /api/health confirms Express and PostgreSQL connectivity', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'ok' });
    expect(res.headers['content-security-policy']).toContain(
      "frame-src 'self' https: http://localhost:* http://127.0.0.1:*",
    );
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  it('GET /api/feed returns an empty list on an empty database', async () => {
    const res = await request(app).get('/api/feed');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [] });
  });

  it('POST /api/lineages creates lineage + Gen 1 atomically and shows it at the top of the feed', async () => {
    const first = await request(app).post('/api/lineages').send({
      title: 'First Drift',
      repoUrl: 'https://github.com/example/first-drift',
      demoUrl: 'https://example.github.io/first-drift/',
    });
    expect(first.status).toBe(201);

    const second = await request(app).post('/api/lineages').send({
      title: '  Neon Tunnel  ',
      repoUrl: 'https://github.com/example/neon-tunnel',
      demoUrl: 'http://localhost:8080/tunnel',
    });

    expect(second.status).toBe(201);
    expect(second.body).toMatchObject({
      genNumber: 1,
      title: 'Neon Tunnel',
      repoUrl: 'https://github.com/example/neon-tunnel',
      demoUrl: 'http://localhost:8080/tunnel',
    });

    const lineage = await Lineage.findByPk(second.body.lineageId);
    const generation = await Generation.findByPk(second.body.generationId);

    expect(lineage).not.toBeNull();
    expect(generation).not.toBeNull();
    expect(lineage?.currentChampionGenId).toBe(second.body.generationId);
    expect(generation?.lineageId).toBe(second.body.lineageId);
    expect(generation?.genNumber).toBe(1);

    const feedRes = await request(app).get('/api/feed');
    expect(feedRes.status).toBe(200);
    expect(feedRes.body.items).toHaveLength(2);
    expect(feedRes.body.items[0].lineageId).toBe(second.body.lineageId);
    expect(feedRes.body.items[1].lineageId).toBe(first.body.lineageId);
  });

  it('POST /api/lineages rejects invalid titles, malformed URLs, and unsafe demoUrl schemes', async () => {
    const invalidPayloads = [
      {
        title: 'A',
        repoUrl: 'https://github.com/example/short-title',
        demoUrl: 'https://example.github.io/demo',
      },
      {
        title: 'Bad Repo',
        repoUrl: 'not-a-url',
        demoUrl: 'https://example.github.io/demo',
      },
      {
        title: 'XSS Demo',
        repoUrl: 'https://github.com/example/xss',
        demoUrl: 'javascript:alert(1)',
      },
      {
        title: 'Data URI Demo',
        repoUrl: 'https://github.com/example/data',
        demoUrl: 'data:text/html,<script>alert(1)</script>',
      },
      {
        title: 'Protocol Relative Demo',
        repoUrl: 'https://github.com/example/proto',
        demoUrl: '//evil.test/demo.html',
      },
      {
        title: 'Plain HTTP Remote Demo',
        repoUrl: 'https://github.com/example/http',
        demoUrl: 'http://example.com/demo',
      },
      {
        title: 'Path Traversal Demo',
        repoUrl: 'https://github.com/example/traversal',
        demoUrl: '/demos/../index.html',
      },
    ];

    for (const payload of invalidPayloads) {
      const res = await request(app).post('/api/lineages').send(payload);
      expect(res.status, `Expected 400 for "${payload.title}"`).toBe(400);
      expect(res.body.error).toBe('Validation failed');
      expect(res.body.details).toBeDefined();
    }

    expect(await Lineage.count()).toBe(0);
    expect(await Generation.count()).toBe(0);
  });

  it('seedDatabase is idempotent across repeated runs', async () => {
    const firstRun = await seedDatabase();
    expect(firstRun).toEqual({
      inserted: SEED_PROJECTS.length,
      skipped: 0,
      total: SEED_PROJECTS.length,
    });

    const secondRun = await seedDatabase();
    expect(secondRun).toEqual({
      inserted: 0,
      skipped: SEED_PROJECTS.length,
      total: SEED_PROJECTS.length,
    });

    expect(await Lineage.count()).toBe(SEED_PROJECTS.length);
    expect(await Generation.count()).toBe(SEED_PROJECTS.length);

    const feedRes = await request(app).get('/api/feed');
    expect(feedRes.status).toBe(200);
    expect(feedRes.body.items).toHaveLength(SEED_PROJECTS.length);
  });
});
