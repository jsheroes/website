import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const md = (name: string) =>
  glob({ pattern: "**/*.{md,mdx}", base: `./src/content/${name}` });

export const PERSON_ROLES = [
  "speaker",
  "host",
  "organizer",
  "volunteer",
  "ambassador",
  "guest-writer",
] as const;

const people = defineCollection({
  loader: md("people"),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: z.enum(PERSON_ROLES),
      company: z.string().optional(),
      title: z.string(),
      tag: z.string().optional(),
      photo: image(),
      /** Greyscale cutout for the speaker plates; the tinted initials tile is used when missing. */
      portrait: image().optional(),
      /**
       * A list of URLs; utils/links works out the platform of each. Older
       * entries key them by platform, and those keys are ignored.
       */
      links: z
        .union([z.array(z.string()), z.record(z.string(), z.string())])
        .transform((links) => Object.values(links))
        .optional(),
      order: z.number().optional(),
      /**
       * Drafts come from the speaker onboarding workflow. They're left out of
       * production builds and show everywhere else (see utils/people).
       */
      draft: z.boolean().default(false),
    }),
});

const blog = defineCollection({
  loader: md("blog"),
  schema: z.object({
    title: z.string(),
    published: z.coerce.date(),
    summary: z.string().optional(),
    /** The word of the title to underline; the last one when missing. */
    highlight: z.string().optional(),
    author: reference("people"),
    tags: z
      .array(reference("tags"))
      .default([{ collection: "tags" as const, id: "general" }]),
  }),
});

const tags = defineCollection({
  loader: md("tags"),
  schema: z.object({
    name: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = {
  people,
  "speaker-talks": defineCollection({
    loader: md("speaker-talks"),
    schema: z.object({
      title: z.string(),
    }),
  }),
  blog,
  tags,
};
