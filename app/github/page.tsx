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

const description = 'Try JSON Atlas, model an equity payout in EquitySim or explore the EduLoans reviewer screens and lending rules. Browse Priyam Sameer’s public source code.';
export const metadata: Metadata = pageMetadata({ path: '/github', title: 'GitHub projects', description });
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

function Project({ project, priority = false }: { project: GithubShowcaseProject; priority?: boolean }) {
  const story = githubEditorial[project.id];
  const [screen, ...gallery] = story.images;
  const lending = project.id === 'eduloans';
  const controlsOnly = project.id === 'tv-surf';
  const casePath = project.repositories.find(repo => repo.casePath)?.casePath;
  return <article id={`project-${project.id}`} data-github-project={project.id} className={controlsOnly ? styles.controls : lending ? styles.feature : styles.project}>
    <div className={styles.visuals} id={legacyAnchors[project.id]}>
      {controlsOnly ? (
        <iframe className={styles.remote} src="/github-demos/tv-surf/index.html" loading="lazy" sandbox="allow-scripts" referrerPolicy="no-referrer" title="TV Surf channel controls, no video playback" />
      ) : <Media media={{ ...screen, id: `github-${project.id}`, kind: 'image', category: 'prototype-screenshot' }} priority={priority} compact />}
      {gallery.length > 0 && <div className={styles.thumbnails}>{gallery.map((image, index) =>
        <div key={image.src}>
          <Media media={{ ...image, id: `github-${project.id}-${index}`, kind: 'image', category: 'prototype-screenshot' }} compact />
          <span>{['Student intake', 'Partner pipeline', 'Reviewer queue'][index]}</span>
        </div>)}</div>}
    </div>
    <div className={styles.account}>
      <h3>{story.title}</h3>
      <p>{story.summary}</p>
      {story.demoPath && !controlsOnly && <DemoLauncher title={story.title} path={story.demoPath} />}
      {casePath && <Link className={styles.caseLink} href={casePath}>Read the EduLoans case study <Icon name="arrow-right" /></Link>}
      {!story.demoPath && story.decisions.map(choice => <p key={choice.title}>{choice.text}</p>)}
      {lending && <>
        <div className={styles.formula}><code>{story.mechanism.expression}</code><p>{story.mechanism.note}</p></div>
        <Link href="/product/cashkaro-lending-mcp-feedback">Compare the workplace MCP proposal <Icon name="arrow-right" /></Link>
        <h4>Tools the agent can call</h4>
        <ul className={styles.contracts}>{story.tools?.map(tool => <li key={tool}><code>{tool}</code></li>)}</ul>
      </>}
      {project.id === 'equity-simulator' && <code className={styles.formula}>{story.mechanism.expression}</code>}
      <p className={styles.note}>{story.demoPath && !controlsOnly ? story.mechanism.note : story.status}</p>
      <p className={styles.stack}>{story.stack.join(' · ')}</p>
    </div>
    <footer className={styles.sources}>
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
  const tools = projects.filter(p => githubEditorial[p.id]?.demoPath && p.id !== 'tv-surf');
  const controls = projects.filter(p => p.id === 'tv-surf');
  const previews = projects.filter(p => githubEditorial[p.id] && !githubEditorial[p.id].demoPath);
  const other = projects.filter(p => !githubEditorial[p.id]);
  const displayed = [...tools, ...controls, ...previews, ...other];
  const shortcuts = tools.filter(p => ['equity-simulator', 'json-atlas'].includes(p.id));
  const structuredData = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'GitHub projects — Priyam Sameer', url: absoluteUrl('/github'), description,
    mainEntity: { '@type': 'ItemList', numberOfItems: displayed.length, itemListElement: displayed.map((project, index) => ({
      '@type': 'ListItem', position: index + 1, name: githubEditorial[project.id]?.title || project.title, url: absoluteUrl(`/github#project-${project.id}`),
    })) },
  };
  return <PublicShell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs([{ name: 'Home', path: '/' }, { name: 'GitHub projects', path: '/github' }])) }} />
    <Header />
    <main id="main-content" className={styles.page}>
      <header className={styles.intro}>
        <h1>GitHub projects</h1>
        <External href={githubProfileUrl} label="GitHub profile" />
      </header>
      <nav className={styles.index} aria-label="Project shortcuts">
        {shortcuts.map(({ id }) => <DemoLauncher key={id} title={githubEditorial[id].title} path={githubEditorial[id].demoPath!} />)}
        {previews.some(p => p.id === 'eduloans') && <a href="#project-eduloans">Inspect EduLoans <Icon name="arrow-down" /></a>}
        {previews.length > 0 && <a href="#source-previews">Source previews <Icon name="arrow-down" /></a>}
        {(other.length + supporting.length) > 0 && <a href="#notes-repositories">Other repositories <Icon name="arrow-down" /></a>}
      </nav>
      {tools.length > 0 && <section id="tools-experiments" aria-labelledby="tools-heading">
        <header className={styles.sectionTitle}><h2 id="tools-heading">Browser tools &amp; games</h2><p>Run these in your browser. Your inputs stay on this device.</p></header>
        <div className={styles.projects}>{tools.map((project, index) => <Project key={project.id} project={project} priority={index < 2} />)}</div>
      </section>}
      {controls.length > 0 && <section aria-labelledby="controls-heading">
        <header className={styles.sectionTitle}><h2 id="controls-heading">Controls preview</h2></header>
        {controls.map(project => <Project key={project.id} project={project} />)}
      </section>}
      {previews.length > 0 && <section id="source-previews" aria-labelledby="source-heading">
        <header className={styles.sectionTitle}><h2 id="source-heading">Screens &amp; source code</h2><p>Enlarge an original screen or inspect the implementation on GitHub.</p></header>
        <div className={styles.projects}>{previews.map(project => <Project key={project.id} project={project} />)}</div>
      </section>}
      {(other.length + supporting.length) > 0 && <section id="notes-repositories" aria-labelledby="other-heading">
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
