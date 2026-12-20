import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PublicShell from '@/components/PublicShell';
import Icon from '@/components/Icon';
import Media from '@/components/work/Media';
import DemoLauncher from '@/components/github/DemoLauncher';
import { getGithubProjects, githubProfileUrl } from '@/lib/github-projects';
import { buildGithubShowcase, type GithubShowcaseProject } from '@/lib/github-showcase';
import { githubEditorial } from '@/lib/github-editorial';
import { absoluteUrl, breadcrumbs, pageMetadata, serializeJsonLd } from '@/lib/seo';
import styles from './github.module.css';

const description = 'Play a daily word game, switch TV channels or pick five colours at random. Explore the questions behind my experiments and the code I put on GitHub.';
export const metadata: Metadata = pageMetadata({ path: '/github', title: 'Experiments', description });
export const revalidate = 3600;

function External({ href, label }: { href: string; label: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{label}<Icon name="arrow-up-right" /><span className="sr-only"> (opens in a new tab)</span></a>;
}

const sourceFile = (url: string, path: string) => `${url}/blob/main/${path.split('/').map(encodeURIComponent).join('/')}`;

// Preserve category bookmarks where their projects now start.
const legacyAnchors: Record<string, string> = {
  'colour-palette': 'creative-web',
  'theya-audio': 'ai-lending',
  eduloans: 'decision-systems',
};

// The first group mixes a remote, a playable game and a sample dialogue.
// Only a reviewed local demo can open a launcher.
const groups = [
  { id: 'tools-experiments', heading: 'tools-heading', title: 'Games & sound', ids: ['tv-surf', 'scrambl', 'theya-audio'] },
  { id: 'colour-code', heading: 'colour-heading', title: 'Colour, code & data', ids: ['colour-palette', 'json-atlas', 'regex-matcher', 'csv-streamer'] },
  { id: 'source-previews', heading: 'source-heading', title: 'Screens & source code', ids: ['portfolio', 'voice-screening'] },
  { id: 'money', heading: 'money-heading', title: 'Money decisions', ids: ['equity-simulator', 'rocket-card', 'eduloans'] },
];

const previewLabels: Record<string, string> = {
  eduloans: 'Prototype screens · sample records',
  'voice-screening': 'Sample interview dashboard',
  'rocket-card': 'Sample spending form',
};

const actionLabels: Record<string, string> = {
  scrambl: 'Play Scrambl',
  'colour-palette': 'Pick five colours',
  'regex-matcher': 'Test a pattern',
  'csv-streamer': 'Convert a CSV',
};

function Launch({ id }: { id: string }) {
  const story = githubEditorial[id];
  return story.demoPath && id !== 'tv-surf'
    ? <DemoLauncher title={story.title} path={story.demoPath} label={actionLabels[id]} />
    : null;
}

function Project({ project, priority = false }: { project: GithubShowcaseProject; priority?: boolean }) {
  const story = githubEditorial[project.id];
  const [screen, ...gallery] = story.images;
  const lending = project.id === 'eduloans';
  const controlsOnly = project.id === 'tv-surf';
  const casePath = project.repositories.find(repo => repo.casePath)?.casePath;
  return <article id={`project-${project.id}`} data-github-project={project.id} className={controlsOnly ? styles.controls : lending ? styles.feature : styles.project}>
    <header className={styles.opening} id={legacyAnchors[project.id]}>
      <h3 id={controlsOnly ? 'controls-heading' : undefined}>{story.title}</h3>
      <p className={styles.question}>{story.kicker}</p>
      {controlsOnly && <p>{story.summary}</p>}
      {story.demoPath && !controlsOnly
        ? <Launch id={project.id} />
        : <span className={styles.preview}>{previewLabels[project.id] ?? story.status}</span>}
    </header>
    <div className={styles.visuals}>
      {controlsOnly ? (
        <iframe className={styles.remote} src="/github-demos/tv-surf/index.html" loading="lazy" sandbox="allow-scripts" referrerPolicy="no-referrer" title="TV Surf channel controls, no video playback" />
      ) : <Media media={{ ...screen, id: `github-${project.id}`, kind: 'image', category: 'prototype-screenshot' }} priority={priority} compact />}
      {gallery.length > 0 && <div className={styles.thumbnails}>{gallery.map((image, index) =>
        <div key={image.src}>
          <Media media={{ ...image, id: `github-${project.id}-${index}`, kind: 'image', category: 'prototype-screenshot' }} compact />
          <span>{['Student intake', 'Partner pipeline', 'Reviewer queue'][index]}</span>
        </div>)}</div>}
    </div>
    {!controlsOnly && <div className={styles.account}>
      <p>{story.summary}</p>
      {project.id === 'colour-palette' && <Link href="/art">See how I use colour in my paintings <Icon name="arrow-right" /></Link>}
      {casePath && <Link className={styles.caseLink} href={casePath}>Read the EduLoans case study <Icon name="arrow-right" /></Link>}
      {!story.demoPath && story.decisions.map(choice => <p key={choice.title}>{choice.text}</p>)}
      {lending && <>
        <div className={styles.formula}><code>{story.mechanism.expression}</code><p>{story.mechanism.note}</p></div>
        <Link href="/product/cashkaro-lending-mcp-feedback">Compare the workplace MCP proposal <Icon name="arrow-right" /></Link>
        <h4>Tools the agent can call</h4>
        <ul className={styles.contracts}>{story.tools?.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
      </>}
      {project.id === 'equity-simulator' && <code className={styles.formula}>{story.mechanism.expression}</code>}
      {(story.demoPath || previewLabels[project.id]) && <p className={styles.note}>{story.demoPath ? story.mechanism.note : story.status}</p>}
    </div>}
    <footer className={styles.sources}>
      <p className={styles.stack}>{story.stack.join(' · ')}</p>
      {project.repositories.map(repo => <div className={styles.links} key={repo.name}>
        {story.repositoryRoles && <span>{story.repositoryRoles[repo.name]}</span>}
        <External href={repo.url} label={lending ? repo.name : `${story.title} source`} />
        {repo.archived && <span>Archived</span>}
        {repo.sourcePath && <External href={sourceFile(repo.url, repo.sourcePath)} label={repo.sourcePath} />}
        {story.links?.map(link => <External key={link.path} label={link.label} href={sourceFile(repo.url, link.path)} />)}
      </div>)}
    </footer>
  </article>;
}

export default async function GithubProjectsPage() {
  const repositories = await getGithubProjects();
  const { projects, supporting } = buildGithubShowcase(repositories);
  const remaining = new Map(projects.map(project => [project.id, project]));
  const sections = groups.map(group => ({
    ...group,
    entries: group.ids.flatMap(id => {
      const project = remaining.get(id);
      if (!project || !githubEditorial[id]) return [];
      remaining.delete(id);
      return [project];
    }),
  })).filter(section => section.entries.length);
  const other = [...remaining.values()];
  const displayed = [...sections.flatMap(section => section.entries), ...other];
  const shortcuts = displayed.filter(p => ['scrambl', 'colour-palette'].includes(p.id));
  const hasOther = other.length + supporting.length > 0;
  const structuredData = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Experiments — Priyam Sameer', url: absoluteUrl('/github'), description,
    mainEntity: { '@type': 'ItemList', numberOfItems: displayed.length, itemListElement: displayed.map((project, index) => ({
      '@type': 'ListItem', position: index + 1, name: githubEditorial[project.id]?.title || project.title, url: absoluteUrl(`/github#project-${project.id}`),
    })) },
  };
  return <PublicShell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Experiments', path: '/github' }])) }} />
    <Header />
    <main id="main-content" className={styles.page}>
      <header className={styles.intro}>
        <h1>Things I built out of curiosity.</h1>
        <External href={githubProfileUrl} label="My GitHub profile" />
      </header>
      {(shortcuts.length > 0 || sections.length > 1 || hasOther) && <nav className={styles.index} aria-label="Project shortcuts">
        {shortcuts.map(({ id }) => <Launch key={id} id={id} />)}
        {sections.slice(1).map(section => <a key={section.id} href={`#${section.id}`}>{section.title} <Icon name="arrow-down" /></a>)}
        {hasOther && <a href="#notes-repositories">Other repositories <Icon name="arrow-down" /></a>}
      </nav>}
      {sections.map((section, sectionIndex) => <section key={section.id} id={section.id} aria-labelledby={section.heading}>
        <header className={styles.sectionTitle}><h2 id={section.heading}>{section.title}</h2></header>
        <div className={styles.projects}>{section.entries.map((project, index) =>
          <Project key={project.id} project={project} priority={sectionIndex === 0 && index < 2} />
        )}</div>
      </section>)}
      {hasOther && <section id="notes-repositories" aria-labelledby="other-heading">
        <header className={styles.sectionTitle}><h2 id="other-heading">Other repositories</h2></header>
        <ul className={styles.directory}>
          {[...other.map(project => ({ id: project.id, repo: project.repositories[0] })), ...supporting.map(repo => ({ id: `repository-${repo.name.toLowerCase()}`, repo }))].map(({ id, repo }) =>
            <li key={id} id={`project-${id}`}>
              <External href={repo.url} label={repo.name === 'small-tools-' ? 'Small Tools' : repo.name} />
              <span>{repo.kind === 'Empty repository' ? 'No files published yet' : repo.name === 'daily-build-log' ? 'Build notes and project links' : repo.name === 'small-tools-' ? 'Experiments for everyday tasks' : repo.language || 'Source on GitHub'}{repo.archived && ' · Archived'}</span>
            </li>)}
        </ul>
      </section>}
      {!repositories.length && <p>No public repositories are available here yet.</p>}
    </main>
    <Footer />
  </PublicShell>;
}
