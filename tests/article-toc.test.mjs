import test from 'node:test';
import assert from 'node:assert/strict';
import { rehypeHeadingIds } from '../src/lib/rehype-heading-ids.ts';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import { compileMDX } from 'next-mdx-remote/rsc';

const text = (value) => ({ type: 'text', value });
const heading = (tagName, children, properties = {}) => ({ type: 'element', tagName, properties, children });

test('section IDs support Chinese, inline formatting, duplicate titles and existing IDs', () => {
  const nodes = [
    heading('h2', [text('章节 一')]),
    heading('h3', [text('章节 '), heading('code', [text('一')])]),
    heading('h2', [text('Other')], { id: 'section-章节-一' }),
    heading('h2', [text('!!!')]),
  ];
  rehypeHeadingIds()({ type: 'root', children: nodes });
  assert.deepEqual(nodes.map(n => n.properties.id), [
    'section-章节-一-2', 'section-章节-一-3', 'section-章节-一', 'section-section',
  ]);
});

test('code blocks are not headings and ID counters reset for each document', () => {
  const plugin = rehypeHeadingIds();
  for (let i = 0; i < 2; i++) {
    const nodes = [heading('pre', [text('## Fake heading')]), heading('h2', [text('Real heading')])];
    plugin({ type: 'root', children: nodes });
    assert.equal(nodes[0].properties.id, undefined);
    assert.equal(nodes[1].properties.id, 'section-real-heading');
  }
});

test('Markdown and MDX produce identical server-rendered section anchors', async () => {
  const source = '## 中文 **标题**\n\n### Child `code`\n\n## 中文 **标题**\n\n```md\n## Not a section\n```';
  const markdown = renderToStaticMarkup(createElement(ReactMarkdown, { rehypePlugins: [rehypeHeadingIds], children: source }));
  const { content } = await compileMDX({ source, options: { mdxOptions: { rehypePlugins: [rehypeHeadingIds] } } });
  const mdx = renderToStaticMarkup(content);
  const ids = (html) => [...html.matchAll(/<h[1-3] id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids(markdown), ['section-中文-标题', 'section-child-code', 'section-中文-标题-2']);
  assert.deepEqual(ids(mdx), ids(markdown));
});
