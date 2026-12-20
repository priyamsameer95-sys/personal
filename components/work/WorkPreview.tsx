import Icon from '@/components/Icon';
import Link from 'next/link';
import type { CaseStudy } from '@/lib/work-types';
import { workTypeLabels } from '@/lib/work-types';
import { getCaseDisplayTitle, getPrimaryMedia } from '@/lib/work-presentation';
import { productLinks } from '@/lib/product-links';
import Media from './Media';
import BrandMarks from '@/components/BrandMarks';
import styles from './work-preview.module.css';

export type WorkPreviewStudy = Pick<CaseStudy, 'id' | 'slug' | 'companyId' | 'title' | 'summary' | 'workType' | 'media' | 'heroMediaId' | 'primaryMediaIds'> & {
  visualSummary?: Pick<NonNullable<CaseStudy['visualSummary']>, 'title'>;
  diagramSteps?: { title: string; detail?: string }[];
  companionMedia?: CaseStudy['media'][number];
};
// The direct index and open previews share one editorial record.
type Project = { question: string; account: string; caption: string };
export const projectDetails: Readonly<Record<string, Project>> = {
  'cashkaro-college-money-education-loans': {
    question: 'Which documents can a student leave until later?',
    account: 'I worked backwards from what a lender needed. A student waiting for a visa could already get their admission letter, ID and income proof ready. The lender made the credit decision.',
    caption: 'The student checklist on the public study-abroad site.',
  },
  'cashkaro-eduloans-policy-workflow': {
    question: 'What should the system do when a rule is missing?',
    account: 'I found 13 missing thresholds across five lenders. Those rules still need confirmation. In the prototype, I gave reviewers a way to check uncertain documents before matching a student to a lender.',
    caption: 'Original interaction prototype — sample data; scripted responses.',
  },
  'cashkaro-lending-mcp-feedback': {
    question: 'Who can check a rule, and who can change it?',
    account: 'I proposed one eligibility check for two rule engines via the Model Context Protocol (MCP). Changing a rule would need separate approval. Testing is still pending.',
    caption: 'Proposed policy check and review process.',
  },
  'cashkaro-lender-integration-operations': {
    question: 'What does “received” mean for a borrower?',
    account: 'When a bank acknowledged an application, I wanted the borrower to know whether to wait or send something. I worked with lenders to show the next step and keep the original reply for our team.',
    caption: 'Illustrative handoff. The exact bank integration is unconfirmed.',
  },
  'absolute-silkroute-marketplace': {
    question: 'What happens after two traders find each other?',
    account: 'I heard how traders agreed on price and quantity. I connected those terms to the order, then traced failed payments with finance. The marketplace reported $100M in trade value over nine months.',
    caption: 'A reconstruction of how traders completed a deal.',
  },
  'absolute-crop-health-ai': {
    question: 'What happens to a leaf photo when the signal drops?',
    account: 'I worked with engineers and agronomists so farmers could take a picture offline and get an answer once it synced. The reported dataset covered 14 crops and over 500,000 images. Diagnostic accuracy remains unverified.',
    caption: 'Reconstructed field workflow. Conversational advice was a proposed extension.',
  },
  'absolute-rainfall-grid-insurance': {
    question: 'Can the same rainfall estimate cover two very different farms?',
    account: 'We went from a 25 km grid to 10 km by 10 km cells. I worked with the pricing team on how to use those estimates for farm insurance. A smaller square alone couldn’t tell us whether the estimate was better.',
    caption: 'Reconstructed workflow from rainfall estimates to premium tables.',
  },
  'urbankhet-covid-pivot': {
    question: 'When do you stop trying to save a business you started?',
    account: 'We rebuilt delivery routes in 15 days during the first COVID wave. In the second wave, I had to face a harder question. We could still deliver vegetables, but the numbers no longer worked. I wound down UrbanKhet.',
    caption: 'Our delivery campaign, illustrated by Studio Sorted.',
  },
  'absolute-rural-credit-uli': {
    question: 'What can a lender learn from a farm record?',
    account: 'I shaped farm assessments for lenders and worked on data sharing through the Unified Lending Interface (ULI). Each lender retained the credit decision.',
    caption: 'RiskStac’s public overview of the data behind an assessment.',
  },
  'urbankhet-farm-to-fork': {
    question: 'Did people want a garden or just the vegetables?',
    account: 'I started with terrace gardens. People wanted someone to bring them fresh vegetables. I signed up the first 44 customers myself, found growers and built a storefront around what we could deliver each week.',
    caption: 'Choosing a pack and delivery date on the original storefront.',
  },
};

export function projectStatus(study: WorkPreviewStudy) {
  if (study.companyId === 'urbankhet') return 'Venture';
  return study.workType === 'delivered' ? 'Delivered' : workTypeLabels[study.workType];
}

const employers: Readonly<Record<string, { name: string; period: string; url?: string }>> = {
  cashkaro: { name: 'CashKaro', period: '2025–Present', url: 'https://cashkaro.com/' },
  absolute: { name: 'Absolute', period: '2021–2024', url: 'https://www.absolute.bio/' },
  urbankhet: { name: 'UrbanKhet', period: '2019–2021' },
};

interface WorkPreviewProps {
  study: WorkPreviewStudy;
  priority?: boolean;
  reveal?: boolean;
  showBrand?: boolean;
  layout?: 'card' | 'lead' | 'diagram';
}

export default function WorkPreview({ study, priority = false, reveal = false, showBrand = true, layout = 'card' }: WorkPreviewProps) {
  const media = getPrimaryMedia(study)[0];
  const portrait = layout === 'lead' && media?.kind === 'video' && media.frame === 'portrait';
  const title = getCaseDisplayTitle(study);
  const product = productLinks[study.slug];
  const project = projectDetails[study.slug];
  const status = projectStatus(study);
  const company = employers[study.companyId];
  const logo = showBrand && <BrandMarks companyId={study.companyId} small />;

  const heading = <header className={styles.projectHeading} data-reveal={reveal ? '' : undefined}>
    <div className={styles.brand}>
      {showBrand && company?.url ? <a href={company.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${company.name} (opens in a new tab)`} data-analytics="outbound_clicked" data-analytics-target="company_website">
        {logo}<Icon name="arrow-up-right" />
      </a> : logo}
      <p>{company && <>{company.period} · </>}{status}</p>
    </div>
    <h3 id={`preview-${study.id}`} tabIndex={-1}>{title}</h3>
  </header>;
  return <article className={`${styles.preview}${layout === 'lead' ? ` ${styles.lead}` : layout === 'diagram' ? ` ${styles.diagram}` : ''}${portrait ? ` ${styles.portraitLead}` : ''}${!media ? ` ${styles.textOnly}` : ''}`} aria-labelledby={`preview-${study.id}`}>
    {heading}
    {media && <div className={styles.evidence}>
      <Media media={project ? { ...media, caption: project.caption } : media} diagramSteps={study.diagramSteps} priority={priority} compact />
    </div>}
    <div className={styles.story}>
      <div className={styles.account}>
        <p className={styles.summary}>{project?.account ?? study.summary}</p>
        <div className={styles.actions}>
          <Link href={`/product/${study.slug}`} data-analytics-id={`preview-${study.slug}`} className="ink-link">Full case study <span aria-hidden="true"><Icon name="arrow-up-right" /></span><span className="sr-only">: {title}</span></Link>
          {study.slug === 'cashkaro-eduloans-policy-workflow' && <Link href="/github#project-eduloans" className="ink-link">Prototype screens <Icon name="arrow-right" /></Link>}
          {product && <a href={product.href} className="ink-link" target="_blank" rel="noopener noreferrer" data-analytics="outbound_clicked" data-analytics-target="live_product">{product.label}<span aria-hidden="true"><Icon name="arrow-up-right" /></span><span className="sr-only"> (opens in a new tab)</span></a>}
        </div>
      </div>
    </div>
    {portrait && study.companionMedia && <div className={styles.companion}>
      <Media media={{ ...study.companionMedia, caption: 'Sorted-Packs — the original customer offer.' }} compact />
    </div>}
  </article>;
}
