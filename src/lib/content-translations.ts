import { getAllContent, type ContentCollection } from "@/lib/content";

interface TranslationPair {
  sourceSlug: string;
  englishSlug: string;
}

export type TranslationPairs = Record<ContentCollection, TranslationPair[]>;

/** The `sourceSlug` in each English file is the only record of which Chinese entry it translates. */
function pairsFor(collection: ContentCollection): TranslationPair[] {
  return getAllContent(collection, "en").flatMap(({ slug, sourceSlug }) =>
    sourceSlug ? [{ sourceSlug, englishSlug: slug }] : []
  );
}

export function getTranslationPairs(): TranslationPairs {
  return { posts: pairsFor("posts"), notes: pairsFor("notes") };
}

export function getEnglishSlug(collection: ContentCollection, sourceSlug: string) {
  return pairsFor(collection).find((pair) => pair.sourceSlug === sourceSlug)?.englishSlug;
}
