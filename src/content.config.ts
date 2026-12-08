import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// A file under `_drafts/` is not read at all, so its images never reach dist/.
// `visibility: draft` keeps an entry off every page, but its images are still built.
// Unannounced material wants the folder, and the folder is git-ignored: this repository
// is public, so anything committed is published whether or not the site shows it.
const pattern = ['**/*.{md,mdx}', '!_drafts/**'];
// Translations share a slug, so the entry id is `<locale>/<slug>` and never collides.
const generateId = ({ entry, data }: { entry: string; data: Record<string, unknown> }) =>
  data.locale && data.slug ? `${data.locale}/${data.slug}` : entry.replace(/\.mdx?$/, '');

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lower-case letters, digits and single hyphens only');
const locale = z.enum(['en', 'ko']);
const visibility = z.enum(['draft', 'public']);
const seo = z
  .object({ title: z.string().optional(), description: z.string().optional() })
  .optional();

// An image and its text alternative travel together. An empty alt marks it decorative.
const picture = <T extends z.ZodType>(src: T) => z.object({ src, alt: z.string() });

const games = defineCollection({
  loader: glob({ base: './src/content/games', pattern, generateId }),
  schema: ({ image }) =>
    z
      .object({
        slug,
        locale,
        title: z.string(),
        summary: z.string(),
        status: z.enum(['in-development', 'coming-soon', 'released']),
        visibility,
        cover: picture(image()).optional(),
        screenshots: z.array(picture(image())).default([]),
        trailerUrl: z.url().optional(),
        releaseDate: z.string().optional(), // printed as written: "2027", "Q3 2027", "May 4, 2027"
        steamAppId: z.string().regex(/^\d+$/, 'numeric Steam app ID').optional(),
        // True only after the store page opens for a signed-out visitor.
        steamStoreLive: z.boolean().default(false),
        // What the store actually offers. Left out: wishlist before release, buy after.
        steamAction: z.enum(['wishlist', 'buy', 'play']).optional(),
        featured: z.boolean().default(false), // one per locale
        seo,
      })
      .refine((d) => !d.steamStoreLive || d.steamAppId, {
        message: 'steamStoreLive: true needs a numeric steamAppId',
        path: ['steamAppId'],
      }),
});

const journal = defineCollection({
  loader: glob({ base: './src/content/journal', pattern, generateId }),
  schema: ({ image }) =>
    z.object({
      slug,
      locale,
      title: z.string(),
      summary: z.string(),
      publishedAt: z.coerce.date(),
      updatedAt: z.coerce.date().optional(),
      visibility,
      gameSlug: slug.optional(),
      cover: picture(image()).optional(),
      seo,
    }),
});

const press = defineCollection({
  loader: glob({ base: './src/content/press', pattern }),
  schema: z.object({
    locale,
    summary: z.string(),
    gameSlug: slug.optional(),
    downloads: z.array(
      z.object({
        label: z.string(),
        file: z.string(),
        format: z.string(),
        size: z.string(),
        credit: z.string().optional(),
        usage: z.string().optional(),
      }),
    ),
  }),
});

export const collections = { games, journal, press };
