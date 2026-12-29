import type { z } from 'zod';
import { authContent } from './content/auth';
import { dashboardContent } from './content/dashboard';
import { announcements, helpContent } from './content/help';
import { pagesContent } from './content/pages';
import { navigation } from './navigation';
import {
  announcementsSchema,
  authContentSchema,
  dashboardContentSchema,
  helpContentSchema,
  pagesContentSchema,
} from './schemas/content';
import { navigationSchema } from './schemas/navigation';

const contentSchemas = {
  announcements: announcementsSchema,
  auth: authContentSchema,
  dashboard: dashboardContentSchema,
  help: helpContentSchema,
  navigation: navigationSchema,
  pages: pagesContentSchema,
} as const;

export type ContentKey = keyof typeof contentSchemas;
export type ContentFor<Key extends ContentKey> = z.infer<(typeof contentSchemas)[Key]>;

/** Implement this against a CMS to replace the bundled content. */
export interface ContentSource {
  load(key: ContentKey): Promise<unknown>;
}

const bundledContent: { [Key in ContentKey]: ContentFor<Key> } = {
  announcements,
  auth: authContent,
  dashboard: dashboardContent,
  help: helpContent,
  navigation,
  pages: pagesContent,
};

const bundledSource: ContentSource = {
  load: async (key) => bundledContent[key],
};

export function createContentReader(source: ContentSource) {
  return async <Key extends ContentKey>(key: Key): Promise<ContentFor<Key>> =>
    contentSchemas[key].parse(await source.load(key)) as ContentFor<Key>;
}

export const getContent = createContentReader(bundledSource);
