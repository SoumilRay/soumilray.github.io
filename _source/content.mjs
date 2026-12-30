import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { createHash } from 'node:crypto';
import { parse } from 'yaml';
import MarkdownIt from 'markdown-it';
import sharp from 'sharp';

const markdown = new MarkdownIt({ html: false });
const images = /\.(jpe?g|png|webp|avif)$/i;
const compare = (a, b) => a.order - b.order || a.title.localeCompare(b.title, 'en', { numeric: true });
const list = dir => existsSync(dir) ? readdirSync(dir, { withFileTypes: true })
  .filter(item => !item.name.startsWith('.')) : [];

function entry(file, slug, required) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error(file + ': use a lowercase URL name with hyphens');
  const text = readFileSync(file, 'utf8').trim().replaceAll('\r\n', '\n');
  const parts = /^---\n([\s\S]*?)\n---\n([\s\S]+)$/.exec(text);
  if (!parts) throw Error(file + ': expected a header between --- lines, then Markdown text');
  let fields;
  try { fields = parse(parts[1], { maxAliasCount: 0 }); }
  catch (error) { throw Error(file + ': ' + error.message); }
  for (const key of ['title', required]) {
    if (typeof fields?.[key] !== 'string' || !fields[key].trim()) throw Error(file + ': missing or invalid ' + key);
  }
  return { ...fields, slug, html: markdown.render(parts[2].trim()).trim() };
}

export async function loadContent(root, output) {
  const books = [], essays = [], photos = [];
  const bookDir = join(root, 'books');
  const essayDir = join(root, 'musings');
  const photoDir = join(root, 'photographs');
  const cache = join(root, '.cache', 'photos');
  mkdirSync(cache, { recursive: true });
  let reused = 0;
  for (const folder of ['covers', 'photos']) mkdirSync(join(output, 'assets', folder), { recursive: true });

  for (const folder of list(bookDir).filter(item => item.isDirectory())) {
    const dir = join(bookDir, folder.name);
    const book = entry(join(dir, 'notes.md'), folder.name, 'author');
    const covers = list(dir).filter(f => f.isFile() && /^cover\./i.test(f.name)
      && (images.test(f.name) || /\.svg$/i.test(f.name)));
    if (covers.length !== 1) throw Error(dir + ': include one cover.jpg, .png, .webp, .avif or .svg');
    const cover = join(dir, covers[0].name);
    const svg = /\.svg$/i.test(cover);
    book.path = 'assets/covers/' + book.slug + (svg ? '.svg' : '.webp');
    const target = join(output, book.path);
    if (svg) copyFileSync(cover, target);
    else await sharp(cover).autoOrient().resize(700, 1050, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90 }).toFile(target);

    const { width, height } = await sharp(target).metadata();
    book.ratio = width / height;
    book.order ??= 0;
    if (!Number.isFinite(book.order)) throw Error(dir + ': check optional order number');
    books.push(book);
  }

  for (const item of list(essayDir).filter(f => f.isFile() && f.name.endsWith('.md'))) {
    const essay = entry(join(essayDir, item.name), basename(item.name, '.md'), 'date');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(essay.date) || isNaN(Date.parse(essay.date)) ||
        new Date(essay.date).toISOString().slice(0, 10) !== essay.date) {
      throw Error(item.name + ': use a valid date in YYYY-MM-DD format');
    }
    essays.push(essay);
  }

  for (const { name } of list(photoDir).filter(f => f.isFile())) {
    if (name.endsWith('.alt.txt')) continue;
    if (!images.test(name)) throw Error(name + ': use JPEG, PNG, WebP or AVIF for photographs');
    const stem = basename(name, extname(name));
    const prefix = /^(\d+)__/.exec(stem);
    const title = stem.slice(prefix?.[0].length ?? 0).trim();
    if (!title) throw Error(name + ': add a caption to the filename');
    const altPath = join(photoDir, stem + '.alt.txt');
    const alt = existsSync(altPath) ? readFileSync(altPath, 'utf8').trim() : '';
    const original = readFileSync(join(photoDir, name));
    // Bump v1 when the photo conversion settings change.
    const key = createHash('sha256').update('auto-orient-lossless-v1:')
      .update(JSON.stringify(sharp.versions)).update(original).digest('hex');
    const cached = join(cache, key + '.webp');
    let data;
    if (existsSync(cached)) {
      data = readFileSync(cached);
      reused++;
    } else {
      data = await sharp(original).autoOrient().webp({ lossless: true }).toBuffer();
      const pending = cached + '.' + process.pid + '.tmp';
      writeFileSync(pending, data);
      renameSync(pending, cached);
    }
    const id = createHash('sha256').update(data).digest('hex').slice(0, 20);
    const path = 'assets/photos/' + id + '.webp';
    writeFileSync(join(output, path), data);
    photos.push({ title, alt, path, order: Number(prefix?.[1] ?? 0) });
  }

  console.log(`Photos: ${reused} reused, ${photos.length - reused} processed.`);
  return { books: books.sort(compare), photos: photos.sort(compare),
    essays: essays.sort((a, b) => b.date.localeCompare(a.date)) };
}
