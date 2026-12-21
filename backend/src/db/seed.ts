import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Generation, syncDatabase } from './models.js';
import { connectToDatabase, sequelize } from './sequelize.js';
import { createGen1Lineage } from '../routes/lineages.js';
import type { CreateLineageInput } from '../validation/lineage.js';

export const SEED_PROJECTS: readonly CreateLineageInput[] = [
  {
    title: 'Orbit Drift',
    repoUrl: 'https://github.com/netrace-demo/orbit-drift',
    demoUrl: '/demos/orbit-drift.html',
  },
  {
    title: 'Synth Grid',
    repoUrl: 'https://github.com/netrace-demo/synth-grid',
    demoUrl: '/demos/synth-grid.html',
  },
  {
    title: 'Bouncing Prism',
    repoUrl: 'https://github.com/netrace-demo/bouncing-prism',
    demoUrl: '/demos/bouncing-prism.html',
  },
];

export interface SeedResult {
  inserted: number;
  skipped: number;
  total: number;
}

export async function seedDatabase(): Promise<SeedResult> {
  let inserted = 0;
  let skipped = 0;

  for (const project of SEED_PROJECTS) {
    const existing = await Generation.findOne({
      where: { demoUrl: project.demoUrl },
    });

    if (existing) {
      skipped += 1;
      continue;
    }

    await createGen1Lineage(project);
    inserted += 1;
  }

  return {
    inserted,
    skipped,
    total: SEED_PROJECTS.length,
  };
}

const isDirectRun =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  (async () => {
    try {
      await connectToDatabase();
      await syncDatabase();
      const result = await seedDatabase();
      console.log(
        `Seed complete: ${result.inserted} inserted, ${result.skipped} skipped (${result.total} total).`,
      );
    } finally {
      await sequelize.close();
    }
  })().catch((err: unknown) => {
    console.error('Failed to seed database:', err);
    process.exit(1);
  });
}
