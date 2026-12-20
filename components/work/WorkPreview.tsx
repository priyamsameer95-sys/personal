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
  companionMedia?: CaseStudy['media'][number];
};
// The direct index and open previews share one editorial record.
type Project = { question: string; account: string; caption: string };
export const projectDetails: Readonly<Record<string, Project>> = {
  'cashkaro-college-money-education-loans': {
    question: 'Which documents can a student leave until later?',
    account: 'I led the student journey and lender handoff. Students could prepare their admission letter, ID and income proof while waiting for a visa. Lenders made the credit decision.',
    caption: 'The student checklist on the public study-abroad site.',
  },
  'cashkaro-eduloans-policy-workflow': {
    question: 'When should a reviewer step in?',
    account: 'I built a reviewer check for uncertain documents. Thirteen missing thresholds across five lenders still needed policy confirmation before release.',
    caption: 'Original interaction prototype — sample data; scripted responses.',
  },
  'cashkaro-lending-mcp-feedback': {
    question: 'Who can check a rule, and who can change it?',
    account: 'I proposed one eligibility check for two rule engines via the Model Context Protocol (MCP). Changing a rule would need separate approval. Testing is still pending.',
    caption: 'Proposed policy check and review process.',
  },
  'cashkaro-lender-integration-operations': {
    question: 'What does “received” mean for a borrower?',
    account: 'I worked with lenders to separate receipt from approval. Borrowers saw the next step. Operations kept the lender’s original response to investigate delays.',
    caption: 'Illustrative handoff. The exact bank integration is unconfirmed.',
  },
  'absolute-silkroute-marketplace': {
    question: 'Why let traders negotiate before checkout?',
    account: 'I connected negotiated terms to the order so finance could trace failed payments. The marketplace programme reported $100M in trade value over nine months.',
    caption: 'A reconstruction of how traders completed a deal.',
  },
  'absolute-crop-health-ai': {
    question: 'What happens to a leaf photo when the signal drops?',
    account: 'I worked with engineers and agronomists on offline capture. The reported dataset covered 14 crops and over 500,000 images. Diagnostic accuracy remains unverified.',
    caption: 'Reconstructed field workflow. Conversational advice was a proposed extension.',
  },
  'absolute-rural-credit-uli': {
    question: 'What can a lender learn from a farm record?',
    account: 'I shaped farm assessments for lenders and worked on data sharing through the Unified Lending Interface (ULI). Each lender retained the credit decision.',
    caption: 'RiskStac’s public overview of the data behind an assessment.',
  },
  'urbankhet-farm-to-fork': {
    question: 'How do you keep a produce subscription promise?',
    account: 'I recruited the first 44 customers, found growers and built a storefront around the packs and delivery schedules we could offer.',
    caption: 'Choosing a pack and delivery date on the original storefront.',
  },
};

export function projectStatus(study: WorkPreviewStudy) {
  if (study.companyId === 'urbankhet') return 'Venture';
  return study.workType === 'delivered' ? 'Delivered' : workTypeLabels[study.workType];
}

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

  const heading = <header className={styles.projectHeading} data-reveal={reveal ? '' : undefined}>
    <div className={styles.brand}>
      {showBrand && <BrandMarks companyId={study.companyId} small />}
      <p>{status}</p>
    </div>
    <h3 id={`preview-${study.id}`} tabIndex={-1}>{title}</h3>
  </header>;
  return <article className={`${styles.preview}${layout === 'lead' ? ` ${styles.lead}` : layout === 'diagram' ? ` ${styles.diagram}` : ''}${portrait ? ` ${styles.portraitLead}` : ''}${!media ? ` ${styles.textOnly}` : ''}`} aria-labelledby={`preview-${study.id}`}>
    {heading}
    {media && <div className={styles.evidence}>
      <Media media={project ? { ...media, caption: project.caption } : media} priority={priority} compact />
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
