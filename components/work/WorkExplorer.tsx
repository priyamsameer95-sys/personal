/* Original local reference assets retain their own dimensions and direct image URLs. */
/* eslint-disable @next/next/no-img-element */
import Icon from '@/components/Icon';
import Link from 'next/link';
import type { CaseStudy, WorkCompany } from '@/lib/work-types';
import { getPrimaryMedia } from '@/lib/work-presentation';
import WorkPreview, { type WorkPreviewStudy } from './WorkPreview';
import experiments from '@/content/github-showcase.json';
import WorkFragmentNavigation from './WorkFragmentNavigation';
import styles from './work-explorer.module.css';

export interface WorkExplorerGroup {
  company: Pick<WorkCompany, 'id' | 'name'>;
  studies: WorkPreviewStudy[];
}

// Keep bookmarks stable even as the questions and stories evolve.
export const workThemes = [
  {
    id: 'understanding-people', topic: 'People', title: 'What do people actually need?',
    projects: ['urbankhet-farm-to-fork', 'absolute-upaj-farmer-experience', 'absolute-silkroute-marketplace'],
    related: [{ slug: 'absolute-upaj-international', label: 'Adapting Upaj for Brazil and Malaysia' }],
  },
  {
    id: 'working-with-data', topic: 'Uncertainty', title: 'What happens when information is incomplete?',
    projects: ['cashkaro-eduloans-policy-workflow', 'absolute-crop-health-ai', 'absolute-rainfall-grid-insurance'],
    related: [],
  },
  {
    id: 'starting-out', topic: 'Simplicity', title: 'Can I make something simpler?',
    projects: ['cashkaro-college-money-education-loans'],
    related: [],
  },
  {
    id: 'building-systems', topic: 'Systems', title: 'How do things work together?',
    projects: ['absolute-farm-os-iot-gis', 'cashkaro-lending-mcp-feedback', 'cashkaro-lender-integration-operations', 'absolute-rural-credit-uli'],
    related: [],
  },
  {
    id: 'running-a-business', topic: 'Business', title: 'When does a good product become a good business?',
    projects: ['urbankhet-covid-pivot'],
    related: [
      { slug: 'absolute-trade-payments-erp', label: 'Following the money on SilkRoute' },
      { slug: 'credflow-kuberx-launch', label: 'From sign-up to first use at KuberX' },
      { slug: 'cashkaro-personal-loan-marketplace', label: 'Owning the lending P&L' },
      { slug: 'absolute-agri-input-institutional-commerce', label: 'Getting farm supplies to the buyer' },
    ],
  },
];

const sideProjects = [
  { id: 'json-atlas', note: 'I wanted one JSON example to give me code in three languages.' },
  { id: 'scrambl', note: 'I used the date so friends could play the same puzzle without sharing a code.' },
] as const;

export const selectedWorkSlugs = workThemes.flatMap(theme => theme.projects);
const selectedSlugs = new Set(selectedWorkSlugs);
export const previewMediaIds: Readonly<Record<string, string>> = {
  'cashkaro-college-money-education-loans': 'college-money-abroad-readiness',
  'cashkaro-eduloans-policy-workflow': 'eduloans-prototype-inspector',
  'cashkaro-lending-mcp-feedback': 'lending-mcp-proposal',
  'cashkaro-lender-integration-operations': 'lender-integration-handshake',
  'urbankhet-farm-to-fork': 'urbankhet-storefront-excerpt',
  'urbankhet-covid-pivot': 'urbankhet-studio--delivery-straight-outta-khet',
  'absolute-rainfall-grid-insurance': 'workflow-diagram',
  'absolute-rural-credit-uli': 'upaj-riskstac-data-inputs',
  'absolute-silkroute-marketplace': 'workflow-diagram',
  'absolute-crop-health-ai': 'crop-delivery-boundary',
  'absolute-upaj-farmer-experience': 'upaj-growstac-personalised',
  'absolute-farm-os-iot-gis': 'upaj-growstac-technology',
};

export function prepareWorkGroups(groups: readonly { company: WorkCompany; studies: CaseStudy[] }[]): WorkExplorerGroup[] {
  return groups.map(({ company, studies }) => ({
    company: { id: company.id, name: company.name },
    studies: studies.filter(study => selectedSlugs.has(study.slug)).map(study => {
      const previewId = previewMediaIds[study.slug];
      const media = previewId ? study.media.filter(asset => asset.id === previewId) : getPrimaryMedia(study).slice(0, 1);
      return {
        id: study.id, slug: study.slug, companyId: study.companyId,
        title: study.title, summary: study.summary, workType: study.workType,
        visualSummary: study.visualSummary ? { title: study.visualSummary.title } : undefined,
        media, primaryMediaIds: media.map(asset => asset.id),
        diagramSteps: study.slug === 'absolute-rainfall-grid-insurance' ? study.visualSummary?.workflow.steps : undefined,
        companionMedia: study.slug === 'urbankhet-farm-to-fork'
          ? study.media.find(asset => asset.id === 'urbankhet-linkedin-sorted-packs') : undefined,
      };
    }),
  }));
}

const legacyTargets: Record<string, string> = {
  cashkaro: 'cashkaro-college-money-education-loans',
  absolute: 'absolute-silkroute-marketplace',
  urbankhet: 'urbankhet-farm-to-fork',
  'upaj-stack-title': 'absolute-upaj-farmer-experience',
  'lending-journeys': 'cashkaro-college-money-education-loans',
  'partner-platforms': 'cashkaro-lender-integration-operations',
  'applied-ai': 'cashkaro-eduloans-policy-workflow',
  'operating-business': 'urbankhet-farm-to-fork',
};

export default function WorkExplorer({ groups }: { groups: WorkExplorerGroup[] }) {
  const studies = new Map(groups.flatMap(group => group.studies).map(study => [study.slug, study]));
  const themes = workThemes.map(theme => ({
    ...theme,
    studies: theme.projects.flatMap(slug => studies.has(slug) ? [studies.get(slug)!] : []),
  })).filter(theme => theme.studies.length);
  const career = groups.filter(group => !Object.hasOwn(legacyTargets, group.company.id));
  const fragments = [
    'other-contexts', 'company-index', ...Object.keys(legacyTargets),
    ...career.map(group => group.company.id), ...themes.map(theme => theme.id),
    ...themes.flatMap(theme => [...theme.projects, ...theme.related.map(item => item.slug)].map(slug => `project-${slug}`)),
  ];

  return <div className={styles.explorer}>
    <WorkFragmentNavigation fragments={fragments} />
    <nav id="company-index" className={styles.projectIndex} aria-label="Case studies by problem" tabIndex={-1}>
      {themes.map(theme =>
        <a key={theme.id} className={styles.themeLink} href={`#${theme.id}`}>
          {theme.topic}<Icon name="arrow-down" /><span className="sr-only"> — {theme.title}</span>
        </a>
      )}
    </nav>
    {themes.map(theme =>
      <section key={theme.id} id={theme.id} className={styles.theme} aria-labelledby={`${theme.id}-title`} tabIndex={-1}>
        <h2 id={`${theme.id}-title`} tabIndex={-1}>{theme.title}</h2>
        <div className={styles.projects}>
          {theme.studies.map((study, index) =>
            <div id={`project-${study.slug}`} key={study.id} className={styles.projectTarget} tabIndex={-1}>
              {Object.entries(legacyTargets).filter(([, slug]) => study.slug === slug).map(([fragment]) =>
                <span key={fragment} id={fragment} className={styles.anchorAlias} tabIndex={-1} />
              )}
              <WorkPreview study={study} layout={index === 0 ? 'lead' : 'card'} showBrand={index === 0} />
            </div>
          )}
          {theme.id === 'starting-out' && sideProjects.map(({ id, note }) => {
            const { title, images: [image] } = experiments[id];
            return <Link key={id} href={`/github#project-${id}`} className={styles.experiment}>
              <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
              <div><h3>{title} <Icon name="arrow-right" /></h3><p>{note}</p></div>
            </Link>;
          })}
        </div>
        {theme.related.length > 0 && <ul className={styles.related} aria-label={`Related projects — ${theme.topic}`}>
          {theme.id === 'running-a-business' && studies.has('absolute-silkroute-marketplace') && <li>
            <Link href="/product/absolute-silkroute-marketplace" className="ink-link">What $100M in SilkRoute trade meant <Icon name="arrow-right" /></Link>
          </li>}
          {theme.related.map(item => <li key={item.slug}>
            <Link id={`project-${item.slug}`} href={`/product/${item.slug}`} className="ink-link">{item.label} <Icon name="arrow-right" /></Link>
          </li>)}
        </ul>}
      </section>
    )}
    <section id="other-contexts" className={styles.experienceBridge} aria-labelledby="experience-bridge-title" tabIndex={-1}>
      {career.map(({ company }) => <span key={company.id} id={company.id} className={styles.anchorAlias} />)}
      <h2 id="experience-bridge-title" tabIndex={-1}>Experience</h2><p><Link href="/cv">My career timeline and all 25 projects <Icon name="arrow-right" /></Link></p>
    </section>
  </div>;
}
