const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const EmailContact = require('./helpers/email-contact.cjs');

const root = path.join(__dirname, '..');
const css = new Proxy({}, { get: (_, name) => name === '__esModule' ? false : String(name) });
const link = ({ children, ...props }) => createElement('a', props, children);
const registry = JSON.parse(readFileSync(path.join(root, 'content/work/case-studies.json'), 'utf8'));
function load(filename, stubs = {}) {
  const { outputText } = ts.transpileModule(readFileSync(path.join(root, filename), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, { module, exports: module.exports, URL,
    require: id => id === '@/lib/seo' ? require('./helpers/seo.cjs') : id === '@/components/Icon' ? require('./helpers/icon.cjs') : Object.hasOwn(stubs, id) ? stubs[id] : require(id),
  }, { filename });
  return module.exports;
}
const CvDownload = require('./helpers/cv-download.cjs');
const BrandMarks = load('components/BrandMarks.tsx', {
  '@/lib/brands': load('lib/brands.ts'), './brand-marks.module.css': css,
}).default;
const ContactChooser = load('components/ContactChooser.tsx', { './contact-chooser.module.css': css, './EmailContact': EmailContact }).default;
const Header = load('components/Header.tsx', {
  'next/link': link, 'next/navigation': { usePathname: () => '/' },
  './CvDownload': CvDownload, './ContactChooser': ContactChooser, './site-chrome.module.css': css,
}).default;
const home = load('app/page.tsx', {
  'next/link': link,
  '@/lib/work': { findCaseStudy: slug => registry.caseStudies.find(study => study.slug === slug) },
  '@/components/Header': Header,
  '@/components/github/PlayShelf': load('components/github/PlayShelf.tsx', {
    './play-shelf.module.css': css,
    './DemoLauncher': load('components/github/DemoLauncher.tsx', { './demo.module.css': css }).default,
  }).default,
  '@/components/Footer': load('components/Footer.tsx', { './site-chrome.module.css': css, './EmailContact': EmailContact }).default,
  '@/components/PublicShell': load('components/PublicShell.tsx', { '@/components/SiteAnalytics': () => null }).default,
  '@/components/BrandMarks': BrandMarks,
  '@/components/CvDownload': CvDownload,
  '@/components/HomeMotion': load('components/HomeMotion.tsx', { './home-motion.module.css': css }).default,
  '@/lib/work-presentation': load('lib/work-presentation.ts'),
  '@/components/work/Media': load('components/work/Media.tsx', { './work.module.css': css }).default,
  './home.module.css': css,
});

// A small markup tree lets these checks inspect actual ancestor relationships,
// rather than mistaking a sibling icon's aria-hidden attribute for hidden media.
function markupTree(html) {
  const nodes = [], stack = [];
  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  for (const match of html.matchAll(/<(\/?)([a-z][\w-]*)\b([^>]*)>/gi)) {
    const tag = match[2].toLowerCase();
    if (match[1]) {
      const index = stack.findLastIndex(node => node.tag === tag);
      if (index >= 0) { stack[index].end = match.index + match[0].length; stack.length = index; }
      continue;
    }
    const attributes = Object.fromEntries(Array.from(match[3].matchAll(/([\w:-]+)(?:="([^"]*)"|'([^']*)'|=([^\s>]+))?/g), attribute => [attribute[1], attribute[2] ?? attribute[3] ?? attribute[4] ?? '']));
    const node = { tag, attributes, parent: stack.at(-1), start: match.index, end: match.index + match[0].length };
    nodes.push(node);
    if (!voidTags.has(tag) && !match[3].endsWith('/')) stack.push(node);
  }
  return nodes;
}
function ancestor(node, tag) {
  for (let current = node.parent; current; current = current.parent) if (current.tag === tag) return current;
}
const html = renderToStaticMarkup(createElement(home.default));
const nodes = markupTree(html);
const content = node => html.slice(node.start, node.end);
const textContent = node => content(node).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const study = slug => registry.caseStudies.find(item => item.slug === slug);
const mediaFor = (slug, id) => study(slug).media.find(media => media.id === id);
const project = slug => {
  const action = nodes.find(node => node.tag === 'a' && node.attributes.href === `/product/${slug}` && ancestor(node, 'article'));
  assert.ok(action, `${slug}: its essential story and optional case action are on Home`);
  return ancestor(action, 'article');
};
const descendant = (node, parent) => {
  for (let current = node.parent; current; current = current.parent) if (current === parent) return true;
  return false;
};
const featured = ['urbankhet-farm-to-fork', 'absolute-crop-health-ai', 'cashkaro-eduloans-policy-workflow'];
const exploration = ['cashkaro-lending-mcp-feedback'];

test('the opening introduces curiosity and hands-on work without a repeated biography or project cards', () => {
  const heading = nodes.find(node => node.tag === 'h1');
  assert.equal(textContent(heading), 'I like figuring things out.');
  const introduction = ancestor(heading, 'section');
  assert.match(textContent(introduction), /Product GM at CashKaro Founder of UrbanKhet Bengaluru/);
  assert.match(textContent(introduction), /conversation.*prototype.*entire company/);
  assert.match(textContent(introduction), /Three problems I’ve worked on/);
  assert.doesNotMatch(textContent(introduction), /I’m|General Manager|I founded|I build/);
  assert.ok(textContent(introduction).split(/\s+/).length < 70, 'The first read stays concise');
  assert.doesNotMatch(textContent(introduction), /Priyam Sameer|Product leader|\bps\./);
  assert.doesNotMatch(html, />ps\.</, 'Home uses the wordmark without a competing monogram');
  assert.match(content(introduction), /href="#selected-work"/);
  assert.ok(!nodes.some(node => node.tag === 'article' && descendant(node, introduction)), 'Project accounts begin after the introduction');
  assert.ok(!nodes.some(node => node.tag === 'a' && node.attributes.href?.startsWith('/product') && descendant(node, introduction)), 'The hero introduces the person rather than a case study');
  const selected = nodes.find(node => node.tag === 'section' && node.attributes.id === 'selected-work');
  assert.ok(selected && selected.start >= introduction.end, 'Selected work has its own section after the hero');
  assert.equal(selected.attributes.tabindex, '-1', 'The work jump can transfer keyboard focus');
  const downloads = nodes.filter(node => node.tag === 'button' && node.attributes['aria-label'] === 'Get CV — PDF, email required');
  assert.equal(downloads.length, 1, 'A single prominent CV download remains in the header');
  assert.equal(downloads[0].attributes['aria-haspopup'], 'dialog');
  const cvDialog = nodes.find(node => node.tag === 'dialog' && node.attributes.id === downloads[0].attributes['aria-controls']);
  assert.ok(cvDialog, 'The CV button opens its labelled email request dialog');
  assert.ok(!nodes.some(node => node.tag === 'a' && node.attributes.href === CvDownload.CV_DOWNLOAD_URL), 'The file is not linked before email capture');
  assert.equal(ancestor(downloads[0], 'header')?.attributes.id, 'nav-header');
  assert.doesNotMatch(html, /How I can help|Where I can help|how-i-can-help|work-conversation/);
  assert.ok(nodes.some(node => node.tag === 'a' && node.attributes.href === '/cv'));
  assert.ok(nodes.some(node => node.tag === 'button' && node.attributes['aria-label'] === 'Contact Priyam' && node.attributes['aria-haspopup'] === 'dialog'));
  assert.doesNotMatch(html, /40%|500K|3,600|145 passing|16%|45%|CredFlow|src="\/brands\/bankkaro\.png"|src="\/brands\/upaj-black\.svg"/);
  assert.ok(!nodes.some(node => node.tag === 'a' && node.attributes.href === '/blog'), 'An empty Writing destination is not in primary navigation');
});

test('the shared header uses the same quiet wordmark on Home and inner pages', () => {
  for (const props of [{}, { wordmarkOnly: true }]) {
    const header = renderToStaticMarkup(createElement(Header, props));
    assert.doesNotMatch(header, />ps\.</, 'An inner page must not restore a competing identity mark');
    assert.equal((header.match(/aria-label="Priyam Sameer — home"/g) || []).length, 1);
    assert.match(header, /Download CV/);
    assert.match(header, /Contact Priyam/);
  }
});

test('the compact CV footer does not repeat its already complete contact record', () => {
  const Footer = load('components/Footer.tsx', { './site-chrome.module.css': css, './EmailContact': EmailContact }).default;
  const compact = renderToStaticMarkup(createElement(Footer, { compact: true }));
  assert.match(compact, /Priyam Sameer/);
  assert.doesNotMatch(compact, /mailto:|tel:|Copy email|Let’s talk|linkedin/);
  const normal = renderToStaticMarkup(createElement(Footer));
  assert.match(normal, /Let’s talk/);
  assert.match(normal, /mailto:Priyam.Sameer.95@gmail.com/);
});

test('three questions lead to concrete answers, direct case links and visible evidence', () => {
  const projects = featured.map(project);
  const assets = ['urbankhet-storefront-excerpt', 'crop-delivery-boundary', 'eduloans-prototype-inspector'];
  const answers = [/first 44 customers.*growers.*delivery routes/, /leave the field.*offline.*diagnosis.*reconnected/, /prototype.*13 missing thresholds.*five lenders.*reviewer.*evidence/];
  const selected = nodes.find(n => n.attributes.id === 'selected-work');
  let previous = selected.start;
  for (const [i, article] of projects.entries()) {
    assert.ok(descendant(article, selected));
    assert.ok(article.start >= previous);
    previous = article.end;
    assert.equal(article.attributes.tabindex, '-1');
    const heading = nodes.find(n => n.tag === 'h3' && descendant(n, article));
    assert.equal(article.attributes['aria-labelledby'], heading.attributes.id);
    assert.match(textContent(heading), /\?$/);
    assert.match(textContent(article), answers[i]);
    assert.equal(nodes.filter(n => n.tag === 'a' && descendant(n, article)).length, 1);
    const media = mediaFor(featured[i], assets[i]);
    const asset = nodes.find(n => n.attributes.src === media.src && descendant(n, article));
    assert.ok(asset && asset.start > heading.end);
    assert.ok(existsSync(path.join(root, 'public', asset.attributes.src)));
    for (let n = asset; n; n = n.parent) {
      assert.ok(!['details','dialog'].includes(n.tag) && n.attributes['aria-hidden'] !== 'true' && !Object.hasOwn(n.attributes, 'hidden'));
    }
    if (i === 0) {
      assert.equal(asset.tag, 'source');
      assert.equal(asset.attributes.type, 'video/mp4');
      const video = ancestor(asset, 'video');
      assert.ok(video && descendant(video, article));
      assert.ok(Object.hasOwn(video.attributes, 'controls'));
      assert.ok(Object.hasOwn(video.attributes, 'playsinline'));
      assert.ok(!Object.hasOwn(video.attributes, 'autoplay'));
      assert.equal(video.attributes.preload, 'none');
      assert.equal(video.attributes.poster, media.poster);
      assert.ok(existsSync(path.join(root, 'public', video.attributes.poster)));
      assert.equal(video.attributes['aria-label'], media.title);
      const caption = nodes.find(n => n.tag === 'figcaption' && n.attributes.id === video.attributes['aria-describedby']);
      assert.ok(caption && descendant(caption, article));
      assert.match(textContent(caption), /original storefront.*0:20/);
    } else {
      assert.equal(asset.tag, 'img');
      assert.equal(ancestor(asset, 'button').attributes['aria-haspopup'], 'dialog');
      assert.ok(Number(asset.attributes.width) && Number(asset.attributes.height));
      if (i === 1) {
        assert.match(content(article), /<ol class="steps".*Open full diagram/);
        assert.match(textContent(article), /reconstruct/i);
      } else {
        assert.match(textContent(article), /Original interaction prototype — sample data; scripted responses/);
      }
    }
  }
  assert.match(textContent(projects[1]), /proposed adding chat/);
  for (const slug of exploration) assert.ok(!html.includes('/product/' + slug));
  for (const id of ['home-founder', 'home-agriculture', 'home-lending']) {
    assert.ok(nodes.some(n => n.attributes.id === id && n.attributes.tabindex === '-1'), id);
  }
});

test('three hands-on experiments follow the stories with links to the full portfolio', () => {
  const shelf = nodes.find(n => n.attributes.id === 'experiments');
  assert.ok(shelf && shelf.start > projectsEnd());
  assert.match(textContent(shelf), /Things I couldn’t leave alone.*Play Scrambl.*TV Surf.*Colour Palette.*Shuffle colours/);
  assert.equal(nodes.filter(n => descendant(n, shelf) && n.attributes['aria-label']?.startsWith('Copy #')).length, 5);
  const tv = nodes.find(n => descendant(n, shelf) && n.attributes['aria-label'] === 'TV Surf channel controls');
  assert.ok(tv && tv.attributes.role === 'group');
  assert.equal(nodes.filter(n => descendant(n, tv) && n.tag === 'button').length, 2);
  assert.match(textContent(shelf), /Simulated channels. No video playback/);
  const trade = nodes.find(n => n.attributes.id === 'home-trade');
  assert.equal(trade.attributes.href, '/product/absolute-silkroute-marketplace');
  assert.ok(trade.start > projectsEnd() && trade.end < shelf.start);
  for (const href of ['/product', '/cv', '/github', '/art']) {
    assert.ok(nodes.some(n => n.tag === 'a' && n.attributes.href === href && n.start > projectsEnd() && ancestor(n, 'main')), href);
  }
});

test('the hero shows a full original painting and the shared footer offers direct email and copying', () => {
  const painting = nodes.find(node => node.tag === 'img' && node.attributes.src.startsWith('/art/priyam/'));
  assert.ok(painting && existsSync(path.join(root, 'public', painting.attributes.src)));
  assert.equal(painting.attributes.src, '/art/priyam/tumult-preview.webp');
  assert.equal(Number(painting.attributes.width), 785);
  assert.equal(Number(painting.attributes.height), 1000);
  assert.equal(ancestor(painting, 'a').attributes.href, '/art#tumult');
  const introduction = ancestor(nodes.find(node => node.tag === 'h1'), 'section');
  assert.ok(descendant(painting, introduction), 'The painting is part of the introduction rather than another work card');
  assert.ok(ancestor(painting, 'figure'), 'The full painting keeps its visible caption');
  assert.match(textContent(ancestor(painting, 'figure')), /Tumult One of my paintings/);
  const footer = nodes.find(node => node.tag === 'footer');
  assert.ok(footer && footer.start > projectsEnd(), 'The contact invitation follows the work and experience');
  assert.match(content(footer), /mailto:Priyam.Sameer.95@gmail.com/);
  assert.match(content(footer), /aria-label="Copy email address"/);
  assert.equal(nodes.filter(node => node.tag === 'footer').length, 1);
  const experienceLink = nodes.find(node => node.tag === 'a' && node.attributes.href === '/cv' && ancestor(node, 'main'));
  assert.ok(experienceLink && experienceLink.start > projectsEnd() && experienceLink.start < footer.start, 'The full career remains accessible after the work, before contact');
  assert.equal(nodes.filter(node => node.tag === 'article').length, 3, 'The homepage does not repeat the project organizations as another career grid');
});

function projectsEnd() {
  return Math.max(...featured.map(slug => project(slug).end));
}
