import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync, existsSync, copyFileSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

test('add and remove a book, photo and essay', t => {
  const temp = mkdtempSync(join(tmpdir(), 'bio-test-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const path = name => join(temp, name);
  const html = name => readFileSync(path('_site/' + name + '.html'), 'utf8');
  const build = () => execFileSync(process.execPath, ['_source/build.mjs'], { cwd: temp, encoding: 'utf8' });
  const publishedPhotos = () => readdirSync(path('_site/assets/photos'));
  for (const dir of ['_source', 'books/example', 'photographs', 'musings']) mkdirSync(path(dir), { recursive: true });
  for (const file of ['build.mjs', 'content.mjs', 'bio.html']) {
    copyFileSync(join(import.meta.dirname, file), path('_source/' + file));
  }
  symlinkSync(join(import.meta.dirname, 'node_modules'), path('_source/node_modules'), 'dir');
  symlinkSync(join(import.meta.dirname, '../assets'), path('assets'), 'dir');
  copyFileSync(path('assets/portrait.jpg'), path('books/example/cover.jpg'));
  writeFileSync(path('books/example/notes.md'), '---\ntitle: Test & title\nauthor: A Person\n---\n\n**Notes**');
  copyFileSync(path('assets/portrait.jpg'), path('photographs/June & May 2026.jpg'));
  writeFileSync(path('musings/essay.md'), '---\ntitle: First post\ndate: 2026-12-28\n---\n\n*Hello*');
  assert.match(build(), /0 reused, 1 processed/);
  const first = publishedPhotos();
  assert.equal(first.length, 1);
  assert.match(html('bookshelf/example'), /<strong>Notes<\/strong>/);
  assert.match(html('bookshelf'), /Test &amp; title/);
  assert.match(html('photographs'), /June &amp; May 2026<\/figcaption>/);
  assert.match(html('musings/essay'), /28 December 2026/);
  renameSync(path('photographs/June & May 2026.jpg'), path('photographs/01__atlanta.jpg'));
  assert.match(build(), /1 reused, 0 processed/);
  assert.deepEqual(publishedPhotos(), first);
  assert.match(html('photographs'), /atlanta<\/figcaption>/);
  copyFileSync(path('assets/paper.png'), path('photographs/paper.png'));
  assert.match(build(), /1 reused, 1 processed/);
  assert.equal(publishedPhotos().length, 2);
  copyFileSync(path('assets/oak.png'), path('photographs/paper.png'));
  assert.match(build(), /1 reused, 1 processed/);
  for (const name of ['books', 'musings', 'photographs']) rmSync(path(name), { recursive: true });
  build();
  assert.ok(!existsSync(path('_site/bookshelf/example.html')));
  assert.ok(!existsSync(path('_site/musings/essay.html')));
  assert.doesNotMatch(html('photographs'), /<figure/);
  assert.deepEqual(publishedPhotos(), []);
});
