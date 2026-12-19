import { Router } from 'express';
import { ValidationError } from 'sequelize';
import { z } from 'zod';
import { Generation, Lineage } from '../db/models.js';
import { sequelize } from '../db/sequelize.js';
import { createLineageSchema, type CreateLineageInput } from '../validation/lineage.js';

export interface FeedItem {
  lineageId: string;
  generationId: string;
  genNumber: number;
  title: string;
  repoUrl: string;
  demoUrl: string;
  createdAt: string;
}

function toFeedItem(lineage: Lineage, generation: Generation): FeedItem {
  return {
    lineageId: lineage.id,
    generationId: generation.id,
    genNumber: generation.genNumber,
    title: generation.title,
    repoUrl: generation.repoUrl,
    demoUrl: generation.demoUrl,
    createdAt: lineage.createdAt.toISOString(),
  };
}

export async function createGen1Lineage(input: CreateLineageInput): Promise<FeedItem> {
  return sequelize.transaction(async (transaction) => {
    const lineage = await Lineage.create({ currentChampionGenId: null }, { transaction });

    const generation = await Generation.create(
      {
        lineageId: lineage.id,
        genNumber: 1,
        title: input.title,
        repoUrl: input.repoUrl,
        demoUrl: input.demoUrl,
      },
      { transaction },
    );

    await lineage.update({ currentChampionGenId: generation.id }, { transaction });

    return toFeedItem(lineage, generation);
  });
}

export const lineagesRouter = Router();

lineagesRouter.get('/feed', async (_req, res) => {
  const lineages = await Lineage.findAll({
    include: [
      {
        model: Generation,
        as: 'currentChampion',
        required: true,
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  const items: FeedItem[] = lineages.flatMap((lineage) =>
    lineage.currentChampion ? [toFeedItem(lineage, lineage.currentChampion)] : [],
  );

  res.json({ items });
});

lineagesRouter.post('/lineages', async (req, res, next) => {
  const parsed = createLineageSchema.safeParse(req.body ?? {});

  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: z.flattenError(parsed.error).fieldErrors,
    });
    return;
  }

  try {
    const created = await createGen1Lineage(parsed.data);
    res.status(201).json(created);
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({
        error: 'Validation failed',
        details: { _model: err.errors.map((e) => e.message) },
      });
      return;
    }
    next(err);
  }
});
