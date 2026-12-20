/* Original local reference assets retain their own dimensions and direct image URLs. */
/* eslint-disable @next/next/no-img-element */
import Icon from '@/components/Icon';
import Link from 'next/link';
import type { CaseStudy, WorkCompany } from '@/lib/work-types';
import { getCaseDisplayTitle, getPrimaryMedia } from '@/lib/work-presentation';
import WorkPreview, { projectDetails, projectStatus, type WorkPreviewStudy } from './WorkPreview';
import WorkFragmentNavigation from './WorkFragmentNavigation';
import styles from './work-explorer.module.css';

export interface WorkExplorerGroup {
  company: Pick<WorkCompany, 'id' | 'name'>;
  studies: WorkPreviewStudy[];
}

// The same order drives the short index and the open stories below it.
export const workThemes = [
  {
    id: 'starting-out', title: 'Starting from scratch',
    projects: ['urbankhet-farm-to-fork', 'cashkaro-college-money-education-loans'],
    related: [{ slug: 'credflow-kuberx-launch', label: 'Getting a small business started on KuberX' }],
  },
  {
    id: 'understanding-people', title: 'Understanding how people behave',
    projects: ['absolute-silkroute-marketplace'],
    related: [{ slug: 'absolute-upaj-international', label: 'Adapting Upaj for Brazil and Malaysia' }],
  },
  {
    id: 'working-with-data', title: 'Making decisions with imperfect data',
    projects: ['absolute-crop-health-ai', 'absolute-rainfall-grid-insurance', 'absolute-rural-credit-uli'],
    related: [],
  },
  {
    id: 'building-systems', title: 'Building intelligent systems',
    projects: ['cashkaro-eduloans-policy-workflow', 'cashkaro-lending-mcp-feedback', 'cashkaro-lender-integration-operations'],
    related: [],
  },
  {
    id: 'running-a-business', title: 'Running the business',
    projects: ['urbankhet-covid-pivot'],
    related: [
      { slug: 'cashkaro-personal-loan-marketplace', label: 'Owning the lending P&L' },
      { slug: 'absolute-trade-payments-erp', label: 'Tracing a failed payment' },
      { slug: 'absolute-agri-input-institutional-commerce', label: 'Getting farm supplies to the buyer' },
    ],
  },
];

export const selectedWorkSlugs = workThemes.flatMap(theme => theme.projects);
const supportingSlugs = ['absolute-upaj-farmer-experience', 'absolute-farm-os-iot-gis'];
const selectedSlugs = new Set([...selectedWorkSlugs, ...supportingSlugs]);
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
    'other-contexts', 'company-index', 'upaj-stack-title', ...Object.keys(legacyTargets),
    ...career.map(group => group.company.id), ...themes.map(theme => theme.id),
    ...themes.flatMap(theme => [...theme.projects, ...theme.related.map(item => item.slug)].map(slug => `project-${slug}`)),
  ];

  return <div className={styles.explorer}>
    <WorkFragmentNavigation fragments={fragments} />
    <nav id="company-index" className={styles.projectIndex} aria-label="Case studies by problem" tabIndex={-1}>
      {themes.map(theme => <div key={theme.id} className={styles.indexGroup}>
        <a className={styles.themeLink} href={`#${theme.id}`}>{theme.title}<Icon name="arrow-down" /></a>
        <ul aria-label={theme.title}>
          {theme.studies.map(study => <li key={study.slug}>
            <Link href={`/product/${study.slug}`} prefetch={false} data-analytics-id={`index-${study.slug}`}>
              <strong>{getCaseDisplayTitle(study)}</strong>
              <span className={styles.question}>{projectDetails[study.slug].question}</span>
              <span className={styles.status}>{projectStatus(study)}</span>
              <Icon name="arrow-right" />
            </Link>
          </li>)}
        </ul>
      </div>)}
    </nav>
    {themes.map(theme =>
      <section key={theme.id} id={theme.id} className={styles.theme} aria-labelledby={`${theme.id}-title`} tabIndex={-1}>
        <h2 id={`${theme.id}-title`} tabIndex={-1}>{theme.title}</h2>
        <div className={styles.projects}>{theme.studies.map(study => {
          const layout = study.media[0]?.category === 'diagram' ? 'diagram' : 'lead';
          return <div id={`project-${study.slug}`} key={study.id} className={styles.projectTarget} tabIndex={-1}>
            {Object.entries(legacyTargets).filter(([, slug]) => study.slug === slug).map(([fragment]) => <span key={fragment} id={fragment} className={styles.anchorAlias} tabIndex={-1} />)}
            <WorkPreview study={study} layout={layout} />
          </div>;
        })}</div>
        {theme.id === 'understanding-people' && supportingSlugs.some(slug => studies.has(slug)) && <section className={styles.productStack} aria-labelledby="upaj-stack-title">
          <h3 id="upaj-stack-title" tabIndex={-1}>What would bring a farmer back to Upaj?</h3>
          <div className={styles.supportingGrid}>{supportingSlugs.flatMap(slug => {
            const study = studies.get(slug);
            if (!study) return [];
            const media = study.media[0];
            return [<Link href={`/product/${slug}`} key={slug} className={styles.supportingCard}>
              {media?.kind === 'image' && <div className={styles.supportingImage}><img src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy" decoding="async" /></div>}
              <h4>{getCaseDisplayTitle(study)}<span aria-hidden="true"> <Icon name="arrow-up-right" /></span></h4>
              <p>{slug === supportingSlugs[0] ? 'I wanted a farmer to get to today’s mandi price in fewer steps.' : 'How I worked with sensor readings indoors and plot maps out in the field.'}</p>
              <span>Public product page · October 2026</span>
            </Link>];
          })}</div>
        </section>}
        {theme.related.length > 0 && <ul className={styles.related} aria-label={`More on ${theme.title.toLowerCase()}`}>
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
