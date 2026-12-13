// Tiny, dependency-free front matter + markdown reader.
// Supported markdown: ## and ### headings, paragraphs, - lists, 1. lists,
// **bold**, *italic*, [links](url), and > blockquotes. That's all the posts need.
// One raw HTML block is allowed: a <video ...>...</video> with no blank lines inside.
// Links that start with "/" are site links; the build rewrites them per page.

import { esc } from './html.mjs';

export function parseFrontMatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text };
  const data = {};
  let listKey = null;
  for (const raw of match[1].split('\n')) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim()) continue;
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(item[1]);
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    if (value === '') {
      data[key] = [];
      listKey = key;
    } else {
      listKey = null;
      data[key] = value === 'true' ? true : value === 'false' ? false : /^\d+$/.test(value) ? Number(value) : value;
    }
  }
  // Empty keys with no list items mean "not supplied".
  for (const key of Object.keys(data)) {
    if (Array.isArray(data[key]) && data[key].length === 0) data[key] = null;
  }
  return { data, body: match[2] };
}

function inline(text, link) {
  let out = esc(text);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${link(href)}">${label}</a>`);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return out;
}

/**
 * @param {string} md markdown text
 * @param {(href: string) => string} link maps a link href to its final form
 */
export function renderMarkdown(md, link = (h) => h) {
  const blocks = md.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  const html = [];
  for (const block of blocks) {
    const lines = block.split('\n');
    const heading = block.match(/^(#{2,3})\s+(.*)$/);
    if (/^<video[\s>][\s\S]*<\/video>$/.test(block.trim())) {
      // Site paths in src, poster and href start with "/" and are made relative like any other link.
      html.push(block.trim().replace(/\b(src|poster|href)="(\/[^"]*)"/g, (_, attr, path) => attr + '="' + link(path) + '"'));
    } else if (heading && lines.length === 1) {
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2], link)}</h${level}>`);
    } else if (lines.every((l) => /^\s*-\s+/.test(l))) {
      html.push(`<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*-\s+/, ''), link)}</li>`).join('')}</ul>`);
    } else if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) {
      html.push(`<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+\.\s+/, ''), link)}</li>`).join('')}</ol>`);
    } else if (lines.every((l) => /^>\s?/.test(l))) {
      html.push(`<blockquote><p>${inline(lines.map((l) => l.replace(/^>\s?/, '')).join(' '), link)}</p></blockquote>`);
    } else {
      html.push(`<p>${inline(lines.join(' '), link)}</p>`);
    }
  }
  return html.join('\n');
}

export function wordCount(md) {
  return md.replace(/[#*>\-[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
}
