import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getAllContent, getContentBySlug } from '../src/lib/content.ts';
import { getEnglishSlug, getTranslationPairs } from '../src/lib/content-translations.ts';

const entries = ['zh-CN', 'en'].flatMap((locale) =>
  ['posts', 'notes'].flatMap((collection) => {
    const directory = path.join('content', locale === 'en' ? 'en' : '', collection);
    return fs.readdirSync(directory).map((file) => ({ locale, collection, file: path.join(directory, file), slug: file.replace(/\.mdx?$/, '') }));
  })
);

test('every content file is publishable', () => {
  for (const { locale, collection, file, slug } of entries) {
    assert.match(file, /\.mdx?$/, `${file}: only .md and .mdx files are published`);
    const item = getAllContent(collection, locale).find((entry) => entry.slug === slug);
    assert.ok(item, `${file}: needs a title, a date and a body, otherwise the site skips it`);
    assert.equal(typeof item.title, 'string', `${file}: title must be text`);
    assert.match(String(item.date), /^\d{4}-\d{2}-\d{2}/, `${file}: date must start with YYYY-MM-DD`);
    assert.ok(!Number.isNaN(new Date(item.date).getTime()), `${file}: date is not valid`);
    assert.ok(item.tags === undefined || Array.isArray(item.tags), `${file}: tags must be a list`);
  }
});

test('images are stored in the repository and exist', () => {
  for (const { file } of entries) {
    const source = fs.readFileSync(file, 'utf8');
    assert.ok(!source.includes('![['), `${file}: replace Obsidian ![[image]] embeds, the site removes them`);
    const images = [...source.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g), ...source.matchAll(/^image:[ \t]*["']?([^"'\s]+)/gm)]
      .map((match) => match[1])
      .filter((image) => image !== 'null');
    for (const image of images) {
      assert.ok(image.startsWith('/'), `${file}: move ${image} into public/picture`);
      assert.ok(fs.existsSync(path.join('public', decodeURI(image))), `${file}: missing public${image}`);
    }
  }
});

test('each translation points at one existing Chinese entry', () => {
  const pairs = getTranslationPairs();
  for (const collection of ['posts', 'notes']) {
    assert.equal(pairs[collection].length, getAllContent(collection, 'en').length, `${collection}: every English file needs a sourceSlug`);
    assert.equal(new Set(pairs[collection].map((pair) => pair.sourceSlug)).size, pairs[collection].length, `${collection}: duplicate sourceSlug`);
    for (const { sourceSlug, englishSlug } of pairs[collection]) {
      assert.ok(getContentBySlug(collection, sourceSlug), `${englishSlug}: no Chinese entry named ${sourceSlug}`);
      assert.equal(getEnglishSlug(collection, sourceSlug), englishSlug);
    }
  }
  assert.equal(getEnglishSlug('posts', 'not-a-post'), undefined);
});
