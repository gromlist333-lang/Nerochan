import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export const readingProgressSchema = z.object({
  chapterId: z.number().int().positive(),
  scrollPercent: z.number().min(0).max(100),
  timeSpentSec: z.number().int().min(0),
  isCompleted: z.boolean().optional(),
});

export const readingCompleteSchema = z.object({
  chapterId: z.number().int().positive(),
  scrollPercent: z.number().min(0).max(100),
  timeSpentSec: z.number().int().min(0),
});

export const buyPackSchema = z.object({
  packId: z.number().int().positive(),
});

export const openPackSchema = z.object({
  packOpenId: z.number().int().positive(),
});

export const marketSellSchema = z.object({
  userCardId: z.number().int().positive(),
  price: z.number().int().positive(),
});

export const marketBuySchema = z.object({
  orderId: z.number().int().positive(),
});

export const marketFilterSchema = z.object({
  rarity: z.string().optional(),
  collection: z.string().optional(),
  minPrice: z.coerce.number().int().optional(),
  maxPrice: z.coerce.number().int().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export type ReadingProgressDto = z.infer<typeof readingProgressSchema>;
export type ReadingCompleteDto = z.infer<typeof readingCompleteSchema>;
export type BuyPackDto = z.infer<typeof buyPackSchema>;
export type OpenPackDto = z.infer<typeof openPackSchema>;
export type MarketSellDto = z.infer<typeof marketSellSchema>;
export type MarketBuyDto = z.infer<typeof marketBuySchema>;
export type MarketFilterDto = z.infer<typeof marketFilterSchema>;
