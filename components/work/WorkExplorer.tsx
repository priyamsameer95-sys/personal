/* Original local reference assets retain their own dimensions and direct image URLs. */
/* eslint-disable @next/next/no-img-element */
import Icon from '@/components/Icon';
import Link from 'next/link';
import type { CaseStudy, WorkCompany } from '@/lib/work-types';
import { getCaseDisplayTitle, getPrimaryMedia } from '@/lib/work-presentation';
import BrandMarks from '@/components/BrandMarks';
import WorkPreview, { projectDetails, projectStatus, type WorkPreviewStudy } from './WorkPreview';
import WorkFragmentNavigation from './WorkFragmentNavigation';
import styles from './work-explorer.module.css';

export interface WorkExplorerGroup {
  company: Pick<WorkCompany, 'id' | 'name'>;
  studies: WorkPreviewStudy[];
}

export const selectedWorkSlugs = [
  'cashkaro-college-money-education-loans', 'cashkaro-eduloans-policy-workflow',
  'cashkaro-lending-mcp-feedback', 'cashkaro-lender-integration-operations',
  'absolute-silkroute-marketplace', 'absolute-crop-health-ai',
  'absolute-rural-credit-uli', 'urbankhet-farm-to-fork',
] as const;
const selectedCompanyIds = ['cashkaro', 'absolute', 'urbankhet'];
const supportingSlugs = ['absolute-upaj-farmer-experience', 'absolute-farm-os-iot-gis'];
const selectedSlugs = new Set<string>([...selectedWorkSlugs, ...supportingSlugs]);
export const previewMediaIds: Readonly<Record<string, string>> = {
  'cashkaro-college-money-education-loans': 'college-money-abroad-readiness',
  'cashkaro-eduloans-policy-workflow': 'eduloans-prototype-inspector',
  'cashkaro-lending-mcp-feedback': 'lending-mcp-proposal',
  'cashkaro-lender-integration-operations': 'lender-integration-handshake',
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
        companionMedia: study.slug === 'urbankhet-farm-to-fork'
          ? study.media.find(asset => asset.id === 'urbankhet-linkedin-sorted-packs') : undefined,
      };
    }),
  }));
}

const companyAccounts: Record<string, { name: string; website?: string; period: string; about: string; remit: string }> = {
  cashkaro: {
    name: 'CashKaro', website: 'https://cashkaro.com/', period: '2025–Present',
    about: 'CashKaro connects shoppers to cashback offers and borrowers to lenders.',
    remit: 'As General Manager, I lead lending products, partnerships and P&L.',
  },
  absolute: {
    name: 'Absolute', website: 'https://www.absolute.bio/', period: '2021–2024',
    about: 'Absolute builds tools for farmers, traders and agricultural lenders.',
    remit: 'I progressed from Product Manager to Principal PM across trade and farm data.',
  },
  urbankhet: {
    name: 'UrbanKhet', period: '2019–2021',
    about: 'UrbanKhet delivered produce from growers to households and businesses in Ahmedabad.',
    remit: 'I founded the business and ran operations and P&L.',
  },
};
const legacyTargets: Record<string, string> = {
  'lending-journeys': 'cashkaro-college-money-education-loans',
  'partner-platforms': 'cashkaro-lender-integration-operations',
  'applied-ai': 'cashkaro-eduloans-policy-workflow',
  'operating-business': 'urbankhet-farm-to-fork',
};

export default function WorkExplorer({ groups }: { groups: WorkExplorerGroup[] }) {
  const studies = new Map(groups.flatMap(group => group.studies).map(study => [study.slug, study]));
  const selected = selectedWorkSlugs.flatMap(slug => studies.get(slug) ? [studies.get(slug)!] : []);
  const career = groups.filter(group => !selectedCompanyIds.includes(group.company.id));
  const fragments = ['other-contexts', 'company-index', 'upaj-stack-title', ...Object.keys(legacyTargets), ...groups.map(group => group.company.id), ...selected.map(study => `project-${study.slug}`)];

  return <div className={styles.explorer}>
    <WorkFragmentNavigation fragments={fragments} />
    <nav id="company-index" className={styles.companyNavigation} aria-label="Work by company" tabIndex={-1}>
      {selectedCompanyIds.filter(id => selected.some(study => study.companyId === id)).map(id =>
        <a key={id} href={`#${id}`}>{companyAccounts[id].name}<Icon name="arrow-down" /></a>
      )}
    </nav>
    <nav className={styles.projectIndex} aria-label="Case studies by company">
      {selectedCompanyIds.map(id => {
        const projects = selected.filter(study => study.companyId === id);
        if (!projects.length) return null;
        const { name, period } = companyAccounts[id];
        return <div key={id} className={styles.indexGroup}>
          <p><strong>{name}</strong> <span>{period}</span></p>
          <ul aria-label={name}>
            {projects.map(study => <li key={study.slug}>
              <Link href={`/product/${study.slug}`} prefetch={false} data-analytics-id={`index-${study.slug}`}>
                <strong>{getCaseDisplayTitle(study)}</strong>
                <span className={styles.question}>{projectDetails[study.slug].question}</span>
                <span className={styles.status}>{projectStatus(study)}</span>
                <Icon name="arrow-right" />
              </Link>
            </li>)}
          </ul>
        </div>;
      })}
    </nav>
    {selectedCompanyIds.map(id => {
      const account = companyAccounts[id];
      const companyStudies = selected.filter(study => study.companyId === id);
      if (!companyStudies.length) return null;
      return <section key={id} id={id} className={styles.companySection} aria-labelledby={`${id}-work-title`} tabIndex={-1}>
        <header className={styles.companyHeader}>
          <div className={styles.companyIdentity}>
            {account.website ? <a className={styles.companyLink} href={account.website} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${account.name} (opens in a new tab)`} data-analytics="outbound_clicked" data-analytics-target="company_website"><BrandMarks companyId={id} /><h2 id={`${id}-work-title`} tabIndex={-1}><span className="sr-only">{account.name}</span><Icon name="arrow-up-right" /></h2></a> : <div className={styles.companyLink}><BrandMarks companyId={id} /><h2 id={`${id}-work-title`} tabIndex={-1}><span className="sr-only">{account.name}</span></h2></div>}
            <p>{account.period}</p>
          </div>
          <div className={styles.companyAccount}><p>{account.about}</p><p className={styles.companyRemit}><span className="sr-only">My role</span>{account.remit}</p></div>
        </header>
        <div className={styles.companyProjects}>{companyStudies.map((study, index) => {
          const layout = study.media[0]?.category === 'diagram' ? 'diagram' : 'lead';
          return <div id={`project-${study.slug}`} key={study.id} className={`${styles.projectTarget} ${styles.projectLead}`} tabIndex={-1}>
            {Object.entries(legacyTargets).filter(([, slug]) => study.slug === slug).map(([fragment]) => <span key={fragment} id={fragment} className={styles.anchorAlias} tabIndex={-1} />)}
            <WorkPreview study={study} priority={id === 'cashkaro' && index === 0} showBrand={false} layout={layout} />
          </div>;
        })}</div>
        {id === 'absolute' && <section className={styles.productStack} aria-labelledby="upaj-stack-title">
          <h3 id="upaj-stack-title" tabIndex={-1}>Related Upaj studies</h3>
          <div className={styles.supportingGrid}>{supportingSlugs.flatMap(slug => {
            const study = studies.get(slug);
            if (!study) return [];
            const media = study.media[0];
            return [<Link href={`/product/${slug}`} key={slug} className={styles.supportingCard}>
              {media?.kind === 'image' && <div className={styles.supportingImage}><img src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy" decoding="async" /></div>}
              <h4>{getCaseDisplayTitle(study)}<span aria-hidden="true"> <Icon name="arrow-up-right" /></span></h4>
              <p>{slug === supportingSlugs[0] ? 'Farm monitoring, markets and useful next actions.' : 'Plot context, sensors and field workflows.'}</p>
              <span>Public product page · October 2026</span>
            </Link>];
          })}</div>
        </section>}
      </section>;
    })}
    <section id="other-contexts" className={styles.experienceBridge} aria-labelledby="experience-bridge-title" tabIndex={-1}>
      {career.map(({ company }) => <span key={company.id} id={company.id} className={styles.anchorAlias} />)}
      <h2 id="experience-bridge-title" tabIndex={-1}>Experience</h2><p><Link href="/cv">See the full timeline and all 25 projects <Icon name="arrow-right" /></Link></p>
    </section>
  </div>;
}
