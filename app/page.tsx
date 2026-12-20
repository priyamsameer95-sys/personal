import Icon from '@/components/Icon';
import type { Metadata } from 'next';
import Link from 'next/link';
import { findCaseStudy } from '@/lib/work';
import type { CaseStudyMedia } from '@/lib/work-types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PublicShell from '@/components/PublicShell';
import Media from '@/components/work/Media';
import HomeMotion from '@/components/HomeMotion';
import styles from './home.module.css';
import { pageMetadata, profileStructuredData, serializeJsonLd } from '@/lib/seo';

const description = 'Priyam Sameer leads lending products at CashKaro and founded UrbanKhet. Explore decisions behind College.money, SilkRoute and crop-health AI.';
const title = 'Priyam Sameer — Agriculture, AI & fintech';
export const metadata: Metadata = pageMetadata({ path: '/', title, description });
function asset(slug: string, id: string): CaseStudyMedia | undefined {
  return findCaseStudy(slug)?.media.find(media => media.id === id);
}

export default function HomePage() {
  const college = asset('cashkaro-college-money-education-loans', 'college-money-abroad-readiness');
  const silkRoute = asset('absolute-silkroute-marketplace', 'workflow-diagram');
  const crop = asset('absolute-crop-health-ai', 'crop-delivery-boundary');
  return <PublicShell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(profileStructuredData('/', title, description)) }} />
    <Header wordmarkOnly />
    <main id="main-content"><HomeMotion>
      <section className={styles.hero} aria-labelledby="intro-title">
        <div className={styles.introduction}>
          <h1 id="intro-title" data-entry><span>Agriculture.</span><span>AI.</span><span>Fintech.</span></h1>
          <a href="#selected-work" className={styles.workAction}>See three decisions below <span aria-hidden="true"><Icon name="arrow-down" /></span></a>
        </div>
        <figure className={styles.personalArt}>
          <Link href="/art#tumult" className={styles.painting} aria-label="View Tumult and my paintings">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/priyam/tumult-preview.webp" alt="Tumult — my painting in yellow, teal and black" width={785} height={1000} loading="eager" decoding="async" />
          </Link>
          <figcaption><Link href="/art#tumult">Tumult</Link><span>Original painting.</span></figcaption>
        </figure>
        <p className={styles.location}><span>Product GM at <strong>CashKaro</strong></span><span>Founder of <strong>UrbanKhet</strong></span><span>Bengaluru</span></p>
      </section>

      <section id="selected-work" tabIndex={-1} className={styles.selected} aria-labelledby="selected-work-title">
        <h2 id="selected-work-title" className="sr-only">Three product decisions</h2>
        <article id="home-lending" tabIndex={-1} className={styles.decision} aria-labelledby="college-title">
          <div>
            <p className={styles.byline}>College.money <span>CashKaro</span></p>
            <h3 id="college-title">Which documents can a student leave until later?</h3>
            <p>I led the loan application journey, from the first eligibility check to the lender handoff. Students could prepare their admission letter, ID and income documents while waiting for a visa.</p>
            <Link href="/product/cashkaro-college-money-education-loans" className={styles.caseLink}>Read the College.money case <Icon name="arrow-right" /></Link>
          </div>
          {college && <Media media={{ ...college, caption: 'The public checklist marks the visa or I-20 for later.' }} compact />}
        </article>
        <article id="home-trade" tabIndex={-1} className={styles.decision} aria-labelledby="silkroute-title">
          <div>
            <p className={styles.byline}>SilkRoute <span>Absolute</span></p>
            <h3 id="silkroute-title">Why let traders negotiate before checkout?</h3>
            <p>A commodity listing started a conversation. I connected the terms buyers and sellers agreed on to the order, payment and shipment, so operations could trace a failed payment back to the deal.</p>
            <p className={styles.tradeResult}>The programme reported <strong>$100M in trade value</strong> over nine months across the marketplace.</p>
            <Link href="/product/absolute-silkroute-marketplace" className={styles.caseLink}>Follow a SilkRoute trade <Icon name="arrow-right" /></Link>
          </div>
          {silkRoute && <Media media={{ ...silkRoute, caption: 'Reconstructed trading workflow.' }} compact />}
        </article>
        <article id="home-agriculture" tabIndex={-1} className={styles.decision} aria-labelledby="crop-title">
          <div>
            <p className={styles.byline}>Crop-health AI <span>Absolute</span></p>
            <h3 id="crop-title">What happens to a leaf photo when the signal drops?</h3>
            <p>A farmer might only have a connection on the way home. I worked with engineers and agronomists to let farmers capture a leaf in the field and get a diagnosis once the photo could sync.</p>
            <Link href="/product/absolute-crop-health-ai" className={styles.caseLink}>See how crop diagnosis worked <Icon name="arrow-right" /></Link>
          </div>
          {crop && <Media media={{ ...crop, caption: 'Reconstructed field workflow. Conversational advice was a proposed extension.' }} compact />}
        </article>
      </section>

      <aside id="home-founder" tabIndex={-1} className={styles.founder}>
        <p>I recruited UrbanKhet’s first 44 customers myself. Then I had to source, pack and deliver their orders.</p>
        <Link href="/product/urbankhet-farm-to-fork" className={styles.caseLink}>How I built UrbanKhet <Icon name="arrow-right" /></Link>
      </aside>
      <nav aria-label="More from the portfolio" className={styles.next}>
        <Link href="/product" className={styles.caseLink}>All eight projects <Icon name="arrow-right" /></Link>
        <Link href="/cv" className={styles.caseLink}>Experience <Icon name="arrow-right" /></Link>
        <Link href="/github" className={styles.caseLink}>GitHub projects <Icon name="arrow-right" /></Link>
      </nav>
    </HomeMotion></main>
    <Footer />
  </PublicShell>;
}
