const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const EmailContact = require('./helpers/email-contact.cjs');
const Icon = require('./helpers/icon.cjs');

const root = path.join(__dirname, '..');
const css = new Proxy({}, { get: (_, name) => name === '__esModule' ? false : String(name) });
const shell = ({ children }) => createElement('div', null, children);
const link = ({ children, prefetch, ...props }) => createElement('a', props, children);
const empty = () => null;
const json = filename => JSON.parse(readFileSync(path.join(root, filename), 'utf8'));
const career = json('app/cv/content.json');
const art = json('content/art/works.json');
const registry = json('content/work/case-studies.json');
const escapeHtml = text => String(text).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[character]);
const textContent = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const occurrences = (html, value) => html.split(value).length - 1;
const originalArtistNotes = {
  'public-compass': 'Social differences are evident when seen from top. Our society is divided in different patches of faith, background or religion. Only thing common between all of us-the golden patches irrespective of gender, color, faith. Gold is the true constant of human history',
  tumult: 'Depends on the perspective of the viewer,\n\nLife keeps moving till it lasts, the movement towards chaos and from chaos. See where are you heading towards it/them/him/her or away from it/them/him/her.',
  celestial: 'Questioning the endless efforts of Humans to make a dent in the universe. A universe with billions and trillions of stars & planets, where we just exist on one tiny planet. Is your life worth as much as you think it is?',
  continual: "A small marble in a bigger picture of life. We were destined to meet-\nif not today, then may be tomorrow,\nIf not here, then maybe somewhere near,\nIf not like, this then maybe like that,\nIf we didn't have a happy ending here, then we will have one there.",
  'live-life': "Depends on the perspective of the viewer,\n\nHappiness/Joy/Fulfillment is always around us, it's always about acknowledgment.",
  reminiscence: 'Inspired by people I met and care about',
};

function load(filename, stubs = {}, env = {}) {
  const { outputText } = ts.transpileModule(readFileSync(path.join(root, filename), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, {
    module, exports: module.exports, process: { env }, console, URL,
    require: id => id === '@/lib/seo' ? require('./helpers/seo.cjs') : Object.hasOwn(stubs, id) ? stubs[id] : require(id),
  }, { filename });
  return module.exports;
}

const brands = load('lib/brands.ts');
const BrandMarks = load('components/BrandMarks.tsx', { '@/lib/brands': brands, './brand-marks.module.css': css }).default;
const companyContext = load('lib/company-context.ts');
const presentation = load('lib/work-presentation.ts');
const projectName = slug => presentation.getCaseDisplayTitle(registry.caseStudies.find(study => study.slug === slug));
const shared = {
  'next/link': link,
  '@/components/Header': empty,
  '@/components/Footer': empty,
  '@/components/PublicShell': shell,
  '@/components/BrandMarks': BrandMarks,
  '@/components/EmailContact': EmailContact,
  '@/components/Icon': Icon,
};

function experienceHtml() {
  const Page = load('app/cv/page.tsx', {
    ...shared, './content.json': career, './cv.module.css': css,
    '@/lib/work': { findCaseStudy: slug => registry.caseStudies.find(study => study.slug === slug) },
    '@/lib/company-context': companyContext,
    '@/lib/work-presentation': presentation,
    '@/components/CvDownload': require('./helpers/cv-download.cjs').default,
  }).default;
  return renderToStaticMarkup(createElement(Page));
}

test('the Experience document preserves the full chronology, 25 proof links and accurate work status without unresolved metric headlines', () => {
  const html = experienceHtml();
  const visible = textContent(html);
  assert.doesNotMatch(html, /<details\b|<summary\b/);
  assert.match(html, /<h1>Experience\.<\/h1>/);
  assert.ok(html.includes(escapeHtml(career.profession)));
  assert.ok(html.includes(escapeHtml(career.location)));
  for (const href of [`mailto:${career.contacts.email}`, career.contacts.phoneHref, career.contacts.websiteUrl, career.contacts.linkedinUrl]) assert.ok(html.includes(`href="${escapeHtml(href)}"`), href);
  assert.match(html, /aria-label="Copy email address"/);
  for (const value of [career.contacts.email, career.contacts.phone, career.contacts.website]) assert.ok(visible.includes(escapeHtml(value)), value);
  assert.match(html, /<button[^>]+aria-label="Get CV — PDF, email required"[^>]+aria-haspopup="dialog"/);
  assert.match(html, /type="email" name="email"/);
  assert.doesNotMatch(html, /href="[^\"]+\.pdf/, 'The CV document uses the shared email gate');
  assert.doesNotMatch(html, /Across the product lifecycle|What I bring|<figure\b|<video\b/);
  assert.doesNotMatch(visible, /Dates not specified|supplied material|source-reported|direct-report counts|16%|45%|40%|66%|₹5\.5|₹1\.2|3,600\+/i);
  assert.deepEqual(career.experience.map(job => [job.companyId, job.dates]), [
    ['cashkaro', 'March 2025–Present'],
    ['credflow', 'December 2024–March 2025'],
    ['absolute', 'October 2021–November 2024'],
    ['urbankhet', 'July 2019–September 2021'],
  ]);
  let previousPosition = -1;
  for (const job of career.experience) {
    const jobStart = html.indexOf(`id="${job.companyId}"`);
    assert.ok(jobStart > previousPosition, `Reverse career chronology: ${job.company}`);
    previousPosition = jobStart;
    const jobEnd = html.indexOf('</article>', jobStart);
    const account = html.slice(jobStart, jobEnd);
    assert.ok(html.includes(`id="${job.companyId}-responsibilities"`));
    assert.ok(account.includes(escapeHtml(job.dates)));
    assert.ok(account.includes(escapeHtml(job.title)), job.title);
    for (const role of job.progression) {
      assert.ok(account.includes(escapeHtml(role.title)), role.title);
      assert.ok(account.includes(escapeHtml(role.dates)), role.dates);
    }
    assert.ok(account.includes(escapeHtml(job.companyDescription)));
    for (const responsibility of job.responsibilities) {
      assert.equal(occurrences(account, escapeHtml(responsibility.text)), 1, `State responsibility once: ${responsibility.text}`);
    }
    const workSection = account.slice(account.indexOf(`id="${job.companyId}-responsibilities"`));
    assert.match(workSection, /aria-label="Related work"/);
    for (const proof of job.cases) {
      assert.ok(workSection.includes(`href="/product/${proof.slug}"`), `Proof stays with the role: ${proof.slug}`);
      assert.ok(workSection.includes(escapeHtml(projectName(proof.slug))), proof.slug);
    }
    const company = companyContext.getCompanyContext(job.companyId);
    for (const website of company.websites) assert.ok(account.includes(`href="${website.href}" target="_blank" rel="noopener noreferrer"`), website.label);
    if (job.companyId === 'urbankhet') assert.doesNotMatch(account, /href="https?:/);
    for (const fact of company.facts) assert.ok(!account.includes(escapeHtml(fact.value)), `Company-wide scale is omitted from the CV: ${fact.value}`);
    assert.equal((account.match(new RegExp(`id="${job.companyId}-title"`, 'g')) || []).length, 1, `One company identity: ${job.company}`);
    for (const brandId of company.brandIds) assert.equal(account.split(`src="${brands.brandAssets[brandId].src}"`).length - 1, 1, `One original logo: ${brandId}`);
  }
  assert.equal(career.experience.reduce((count, job) => count + job.progression.length, 0), 7, 'All seven dated roles remain');
  for (const expectedRole of ['Senior Manager, Product Management', 'General Manager, Product Management & Business Growth', 'Senior Product Manager', 'Product Manager', 'Principal Product Manager', 'Founder & Director']) assert.ok(visible.includes(escapeHtml(expectedRole)), expectedRole);
  for (const expectedDate of ['March 2025–March 2026', 'April 2026–Present', 'October 2021–March 2023', 'April 2023–March 2024', 'April–November 2024']) assert.ok(visible.includes(escapeHtml(expectedDate)), expectedDate);
  for (const [slug, status] of [
    ['cashkaro-eduloans-policy-workflow', 'prototype'],
    ['cashkaro-lending-mcp-feedback', 'proposal'],
    ['absolute-ondc-credit-infrastructure', 'proposal'],
  ]) {
    const study = registry.caseStudies.find(study => study.slug === slug);
    assert.equal(study?.workType, status, `Underlying work status: ${slug}`);
    const label = `${projectName(slug)} · ${status}`;
    assert.ok(html.includes(`href="/product/${slug}" class="caseLink">${escapeHtml(label)}</a>`), `Status visible in proof link: ${label}`);
  }
  assert.match(visible, /confirmation of 13 missing thresholds/);
  assert.match(visible, /62 rules, eight lender configurations and 23 workflow states/);
  assert.match(visible, /Lenders made the credit decisions/);
  assert.match(visible, /programme reported \$100M in gross merchandise value over nine months/);
  assert.match(visible, /first 44 customers/);
  assert.match(visible, /35 field workers/);
  assert.match(visible, /How I work/);
  assert.match(visible, /MoEngage/);
  assert.match(visible, /mandi prices/);
  const published = registry.caseStudies.filter(study => study.status !== 'draft');
  assert.equal(published.length, 25);
  for (const study of published) assert.equal(occurrences(html, `href="/product/${study.slug}"`), 1, `One on-site proof destination: ${study.slug}`);
  assert.ok(html.includes(escapeHtml(career.internship.dates)));
  assert.equal(career.internship.dates, 'May–July 2018');
  assert.ok(html.includes(escapeHtml(career.internship.title)));
  assert.ok(html.includes(escapeHtml(career.internship.description)));
  assert.ok(html.includes('href="https://waterfarmers.com/" target="_blank" rel="noopener noreferrer"'));
  assert.ok(html.includes('href="https://cept.ac.in/" target="_blank" rel="noopener noreferrer"'));
  assert.ok(html.includes(escapeHtml(career.education.degree)));
  assert.ok(html.includes(escapeHtml(career.education.dates)));
  assert.equal(career.education.dates, '2014–2019');
  assert.ok(html.includes('href="/art"'));
  for (const context of career.otherContexts) {
    assert.ok(html.includes(`id="${context.id}"`), context.id);
    assert.ok(html.includes(escapeHtml(context.title)), context.title);
    if (context.dates) assert.ok(html.includes(escapeHtml(context.dates)), context.dates);
    assert.ok(html.includes(escapeHtml(context.description)), context.description);
  }
  const support = career.experience.find(job => job.companyId === 'urbankhet').ventureSupport;
  assert.ok(html.includes(`id="${support.id}"`));
  assert.equal(occurrences(html, escapeHtml(support.text)), 1, 'Founder support is stated once with the venture');
  for (const grant of ['TIDE 2.0', 'Gujarat SSIP']) assert.equal(occurrences(visible, grant), 1, `One grant mention: ${grant}`);
  for (const recognition of career.recognitionDetails) {
    assert.equal(occurrences(visible, escapeHtml(recognition.title)), 1, recognition.title);
    assert.ok(html.includes(escapeHtml(recognition.context)), recognition.context);
  }
  for (const skill of career.skills) assert.ok(html.includes(escapeHtml(skill.description)));
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  assert.equal(ids.length, new Set(ids).size, 'Every CV section anchor remains unique');
  for (const destination of ['career', 'internship', 'other-contexts', 'education', 'recognition', 'certifications', 'skills']) {
    assert.match(html, new RegExp(`id="${destination}" tabindex="-1"`), `Keyboard focus follows a jump to ${destination}`);
  }
});

test('both learning entries retain issuer, dates and verification links without printing credential identifiers', () => {
  const html = experienceHtml();
  const visible = textContent(html);
  assert.equal(career.certifications.length, 2);
  for (const certification of career.certifications) {
    assert.ok(html.includes(escapeHtml(certification.title)));
    assert.ok(visible.includes(escapeHtml(certification.issuer)));
    assert.ok(html.includes(`href="${escapeHtml(certification.credentialUrl)}" target="_blank" rel="noopener noreferrer"`));
    assert.match(html, new RegExp(`datetime="${certification.issuedDate}"`, 'i'));
  }
  assert.doesNotMatch(visible, /Credential ID|UC-[a-f\d-]+|[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}/i);
});

test('CV company groups explain context before remit and use directly named links without duplicate website actions', () => {
  const html = experienceHtml();
  for (const job of career.experience) {
    const start = html.indexOf(`id="${job.companyId}"`);
    const account = html.slice(start, html.indexOf('</article>', start));
    const heading = account.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)?.[1];
    assert.ok(heading, `${job.company}: one named company heading`);
    const company = companyContext.getCompanyContext(job.companyId);
    const contextPosition = account.indexOf(escapeHtml(job.companyDescription));
    assert.ok(contextPosition > account.indexOf('</h3>'), `${job.company}: context follows company identity`);
    assert.ok(contextPosition < account.indexOf(escapeHtml(job.title)), `${job.company}: context precedes the personal role`);
    assert.ok(contextPosition < account.indexOf(escapeHtml(job.responsibilities[0].text)), `${job.company}: company and contribution are distinct`);
    for (const [index,website] of company.websites.entries()) {
      assert.equal(occurrences(account, `href="${website.href}"`), 1, `${website.href}: one company destination`);
      const name = website.label.replace(/\s+website$/i, '');
      const identity = index === 0 ? heading : account.match(/<div class="productLinks">([\s\S]*?)<\/div>/)?.[1];
      assert.ok(identity?.includes(`href="${website.href}"`), `${name}: one direct company or product website action`);
      assert.ok(textContent(identity).includes(escapeHtml(name)), name);
      assert.ok(!textContent(account).includes(escapeHtml(`${name} website`)), `${name}: no duplicate website label`);
    }
    if (job.companyId === 'urbankhet') assert.doesNotMatch(heading, /<a\b/, 'UrbanKhet has no invented company website');
    assert.match(account, />Selected work<\/p>/, `${job.company}: named evidence is visibly grouped`);
    for (const proof of job.cases) assert.ok(account.indexOf(escapeHtml(projectName(proof.slug))) > contextPosition, `${proof.slug}: proof stays within its company group`);
  }
  for (const [name, href] of [[career.internship.company, career.internship.website], [career.education.institution, career.education.website]]) {
    assert.equal(occurrences(html, `href="${href}"`), 1, `${name}: one external destination`);
    const linkedHeading = Array.from(html.matchAll(/<h[34]\b[^>]*>([\s\S]*?)<\/h[34]>/g), match => match[1]).find(heading => heading.includes(`href="${href}"`));
    assert.ok(linkedHeading && textContent(linkedHeading).includes(escapeHtml(name)), `${name}: name is the direct link`);
  }
});

test('Experience has a brief opening, three useful jumps and a company-versus-contribution reading hierarchy',()=>{
  const html = experienceHtml();
  const introduction = html.match(/<header class="introduction">([\s\S]*?)<\/header>/)?.[1];
  assert.ok(introduction);
  assert.doesNotMatch(introduction, /Priyam Sameer<\/h1>|mailto:|tel:|Copy email|LinkedIn|<button\b/);
  assert.match(introduction, /I founded .*UrbanKhet.*Absolute.*farmers and traders.*CashKaro/);
  for (const id of ['urbankhet','absolute','cashkaro']) assert.ok(introduction.includes(`href="#${id}"`));
  assert.equal(occurrences(html, 'aria-label="Get CV — PDF, email required"'), 1, 'Only one extra trigger beyond the site header');
  assert.ok(html.indexOf('class="cvAction"') > html.indexOf('id="skills"'));
  assert.match(html, /href="\/privacy" class="caseLink">How I use your email/);
  for (const job of career.experience) assert.equal(job.responsibilities.length, 2);
  const navigation = html.match(/<nav class="pageNav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.equal((navigation.match(/<a\b/g)||[]).length,3);
  for(const id of ['career','background','certifications']) assert.ok(navigation.includes(`href="#${id}"`));
  for(const job of career.experience){
    const start = html.indexOf(`id="${job.companyId}"`);
    const entry = html.slice(start,html.indexOf('</article>',start));
    assert.ok(entry.indexOf('class="companyRail"')<entry.indexOf('class="workAccount"'));
    assert.ok(entry.indexOf(escapeHtml(job.companyDescription))<entry.indexOf(escapeHtml(job.responsibilities[0].text)));
    if(job.progression.length>1){
      const roles = entry.match(/<ol class="roles"[^>]*>([\s\S]*?)<\/ol>/)?.[1];
      const current = job.progression[job.progression.length-1];
      assert.ok(roles.indexOf(escapeHtml(current.title))<roles.indexOf(escapeHtml(job.progression[0].title)),`${job.company}: current role leads`);
      for(const role of job.progression) assert.equal(occurrences(roles,`class="roleTitle">${escapeHtml(role.title)}</`),1,`${job.company}: no duplicated role heading`);
    }
  }
  for(const job of career.experience){
    const start = html.indexOf(`id="${job.companyId}-responsibilities"`);
    const account = html.slice(start,html.indexOf('</section>',start));
    const heading = account.match(/<h4[^>]*>([\s\S]*?)<\/h4>/)?.[1];
    assert.equal(heading,escapeHtml(job.title),`${job.company}: current role leads the contribution column`);
    assert.ok(account.indexOf('</h4>')<account.indexOf('<ul class="responsibilities">'));
  }
  assert.match(html, /<div class="backgroundGrid">/);
  assert.match(html, /<div class="learningGrid">/);
  assert.ok(html.indexOf('id="background"')<html.indexOf('id="education"'));
  assert.ok(html.indexOf('id="education"')<html.indexOf('id="recognition"'));
  assert.ok(html.indexOf('class="contactRecord"')>html.indexOf('id="skills"'));
});

test('contact offers four existing channels in a labelled native dialog', () => {
  const Contact = load('components/ContactChooser.tsx', { './contact-chooser.module.css': css, './EmailContact': EmailContact, '@/components/Icon':Icon }).default;
  const html = renderToStaticMarkup(createElement(Contact));
  assert.match(html, /<button[^>]+aria-label="Contact Priyam"[^>]+aria-haspopup="dialog"[^>]+aria-expanded="false"/);
  assert.match(html, /<dialog[^>]+aria-labelledby="[^"]+"[^>]+aria-describedby="[^"]+"/);
  assert.match(html, /Tell me about the role or product problem you have in mind\./);
  assert.match(html, /aria-label="Close contact options"/);
  for (const href of ['mailto:Priyam.Sameer.95@gmail.com', 'https://www.linkedin.com/in/priyam-sameer', 'https://wa.me/918238452277', 'tel:+918238452277']) assert.ok(html.includes(`href="${href}"`), href);
  assert.equal((html.match(/<a\b/g) || []).length, 4);
  assert.match(html, /aria-label="Copy email address"/);
  for (const anchor of html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) assert.doesNotMatch(anchor[1], /<button\b/);
  assert.equal((html.match(/rel="noopener noreferrer"/g) || []).length, 2);
});

test('original media source links retain provenance and reject unsafe source URLs', () => {
  const Media = load('components/work/Media.tsx', { './work.module.css': css, '@/components/Icon':Icon }).default;
  const image = { id: 'original-photo', kind: 'image', category: 'photograph', src: '/work/original.jpg', alt: 'Company farm photograph', width: 1280, height: 960, caption: 'Original company image; capture date unspecified.', provenance: { kind: 'historical', label: 'UrbanKhet LinkedIn company page', sourceUrl: 'https://www.linkedin.com/company/khet-inc/' } };
  const html = renderToStaticMarkup(createElement(Media, { media: image }));
  assert.match(html, /href="https:\/\/www.linkedin.com\/company\/khet-inc\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /View original source/);
  assert.match(html, /capture date unspecified/);
  for (const sourceUrl of ['javascript:alert(1)', 'data:text/html,hello', 'not-a-url', 'http://example.org/source', '//example.org/source', 'https://user:secret@example.org/source']) {
    const unsafe = renderToStaticMarkup(createElement(Media, { media: { ...image, provenance: { ...image.provenance, sourceUrl } } }));
    assert.doesNotMatch(unsafe, /View original source|href=/);
  }
});

test('six paintings retain original source notes while edited public notes and detail thumbnails stay accessible', async () => {
  const Media = load('components/work/Media.tsx', { './work.module.css': css, '@/components/Icon':Icon }).default;
  const mediaProps = [];
  const ArtGallery = load('components/art/ArtGallery.tsx', { '@/components/work/Media': props => { mediaProps.push(props); return createElement(Media,props); }, './art-gallery.module.css': css, '@/components/Icon':Icon }).default;
  const Page = load('app/art/page.tsx', {
    ...shared, './art.module.css': css,
    '@/lib/db': { publicDb: () => assert.fail('The supplied art portfolio must work without a database') },
    '@/lib/content': { contentExcerpt: value => value || '' },
    '@/components/art/ArtGallery': ArtGallery,
    '@/components/work/Media': Media,
    '@/content/art/works': { artCollections: art.collections, artworks: art.works, portfolioCover: art.portfolioCover },
  }).default;
  const html = renderToStaticMarkup(await Page());
  assert.doesNotMatch(html, /<details\b|<summary\b/);
  assert.equal((html.match(/<article\b/g) || []).length, 6);
  assert.equal(art.works.length, 6);
  assert.deepEqual(art.works.map(work => work.id), Object.keys(originalArtistNotes));
  for (const work of art.works) {
    assert.ok(html.includes(`id="${work.id}"`));
    assert.ok(html.includes(`id="${work.id}" tabindex="-1"`), `Painting jump destination is focusable: ${work.id}`);
    assert.ok(html.includes(escapeHtml(work.medium)));
    assert.ok(html.includes(escapeHtml(work.dimensions)));
    assert.equal(work.originalStatement, originalArtistNotes[work.id], `Unedited source note is retained: ${work.title}`);
    assert.ok(work.statement.trim(), `Readable public note: ${work.title}`);
    for (const paragraph of work.statement.split(/\n\s*\n/)) assert.ok(html.includes(escapeHtml(paragraph)), work.title);
    if (work.originalStatement !== work.statement) assert.ok(!html.includes(escapeHtml(work.originalStatement)), `Do not repeat the unedited source note in public: ${work.title}`);
    assert.ok(html.includes(`href="#${work.id}"`), `Painting index reaches the work: ${work.title}`);
    for (const image of [work.image, ...work.detailImages]) {
      const displayed = mediaProps.find(props => props.media.src === image.src);
      assert.ok(displayed, `Full-size original stays available to enlargement: ${image.src}`);
      assert.ok(html.includes(`src="${escapeHtml(displayed.previewSrc || image.src)}"`), image.src);
      assert.ok(html.includes(`alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}"`), image.alt);
      assert.ok(html.includes(`aria-label="Enlarge image: ${escapeHtml(image.alt)}"`), `Enlargement for ${image.alt}`);
    }
  }
  assert.equal((html.match(/<figcaption\b/g) || []).length, 6);
  assert.doesNotMatch(html, />Detail<\/figcaption>/);
  assert.match(html, /href="\/product"[^>]*>View product work/);
  assert.match(html, /Talk about a painting/);
  const palette = 'href="/github#project-colour-palette"';
  assert.equal(occurrences(html, palette), 1, 'One link to the colour tool');
  assert.ok(html.indexOf(palette) > html.lastIndexOf('</article>'), 'All paintings come before the palette experiment');
  assert.match(html, /five colours at random/);
  assert.doesNotMatch(html, /ANNA|anna-cover|From the portfolio cover|Not for Sale/);
});

test('additional Art reserves known image proportions without inventing missing source dimensions', async () => {
  const Page = load('app/art/page.tsx', {
    ...shared, './art.module.css': css,
    '@/lib/db': { publicDb: async () => ({ rows: [
      { id: 'known-painting', title: 'Known painting', slug: 'known-painting', body_markdown: null, media: [{ kind: 'image', blob_url: '/known.webp', alt_text: 'A portrait painting', width: 600, height: 900 }] },
      { id: 'legacy-painting', title: 'Legacy painting', slug: 'legacy-painting', body_markdown: null, media: [{ kind: 'image', blob_url: '/legacy.webp', alt_text: null, width: null, height: null }] },
    ] }) },
    '@/lib/content': { contentExcerpt: value => value || '' },
    '@/components/art/ArtGallery': empty,
    '@/content/art/works': { artCollections: [], artworks: [] },
  }, { POSTGRES_URL: 'configured' }).default;
  const html = renderToStaticMarkup(await Page());
  assert.match(html, /class="additionalImage" style="aspect-ratio:600 \/ 900"/);
  assert.match(html, /src="\/known.webp" alt="A portrait painting" width="600" height="900" loading="lazy" decoding="async"/);
  assert.match(html, /class="additionalImage"><img src="\/legacy.webp" alt="Legacy painting" loading="lazy" decoding="async"/);
  assert.doesNotMatch(html, /eslint-disable/);
});
