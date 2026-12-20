import Icon from '@/components/Icon';
import type { Metadata } from 'next';
import Link from 'next/link';
import { findCaseStudy } from '@/lib/work';
import type { CaseStudyMedia } from '@/lib/work-types';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PublicShell from '@/components/PublicShell';
import Media from '@/components/work/Media';
import PlayShelf from '@/components/github/PlayShelf';
import HomeMotion from '@/components/HomeMotion';
import styles from './home.module.css';
import { pageMetadata, profileStructuredData, serializeJsonLd } from '@/lib/seo';

const description = 'I founded UrbanKhet, built tools for farmers and traders, and now lead lending products at CashKaro. Here are the questions behind my work, experiments and paintings.';
const title = 'Priyam Sameer — I like figuring things out.';
export const metadata: Metadata = pageMetadata({ path: '/', title, description });
function asset(slug: string, id: string): CaseStudyMedia | undefined {
  return findCaseStudy(slug)?.media.find(media => media.id === id);
}

export default function HomePage() {
  const storefront = asset('urbankhet-farm-to-fork', 'urbankhet-storefront-excerpt');
  const inspector = asset('cashkaro-eduloans-policy-workflow', 'eduloans-prototype-inspector');
  const crop = asset('absolute-crop-health-ai', 'crop-delivery-boundary');
  return <PublicShell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(profileStructuredData('/', title, description)) }} />
    <Header wordmarkOnly />
    <main id="main-content"><HomeMotion>
      <section className={styles.hero} aria-labelledby="intro-title">
        <div className={styles.introduction}>
          <h1 id="intro-title" data-entry><span>I like figuring </span><span>things out.</span></h1>
          <p className={styles.pitch}><span>Sometimes that takes a conversation. </span><span>Sometimes a prototype. </span><span>Once, an entire company.</span></p>
          <a href="#selected-work" className={styles.workAction}>Three problems I’ve worked on <span aria-hidden="true"><Icon name="arrow-down" /></span></a>
        </div>
        <figure className={styles.personalArt}>
          <Link href="/art#tumult" className={styles.painting} aria-label="View Tumult and my paintings">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/priyam/tumult-preview.webp" alt="Tumult — my painting in yellow, teal and black" width={785} height={1000} loading="eager" decoding="async" />
          </Link>
          <figcaption><Link href="/art#tumult">Tumult</Link><span>One of my paintings.</span></figcaption>
        </figure>
        <p className={styles.location}><span>Product GM at <strong>CashKaro</strong></span><span>Founder of <strong>UrbanKhet</strong></span><span>Bengaluru</span></p>
      </section>

      <section id="selected-work" tabIndex={-1} className={styles.selected} aria-labelledby="selected-work-title">
        <h2 id="selected-work-title" className="sr-only">Three problems I’ve worked on</h2>
        <article id="home-founder" tabIndex={-1} className={styles.decision} aria-labelledby="founder-title">
          <div>
            <p className={styles.byline}>UrbanKhet <span>Founder</span></p>
            <h3 id="founder-title">Did people want a terrace garden or just the vegetables?</h3>
            <p>I started UrbanKhet to help people grow food on their rooftops. People kept asking if we could just deliver the vegetables. I signed up our first 44 customers myself, found growers and worked out the delivery routes.</p>
            <Link href="/product/urbankhet-farm-to-fork" className={styles.caseLink}>How I built UrbanKhet <Icon name="arrow-right" /></Link>
          </div>
          {storefront && <Media media={{ ...storefront, caption: 'Choosing a pack and delivery day on our original storefront' }} compact />}
        </article>
        <article id="home-agriculture" tabIndex={-1} className={styles.decision} aria-labelledby="crop-title">
          <div>
            <p className={styles.byline}>Crop-health AI <span>Absolute</span></p>
            <h3 id="crop-title">What if asking for another photograph meant walking back to the field?</h3>
            <p>A farmer might have to leave the field to get a signal. That made the first photo matter. I worked with engineers and agronomists so farmers could photograph a leaf offline and get a diagnosis once the phone reconnected.</p>
            <Link href="/product/absolute-crop-health-ai" className={styles.caseLink}>Follow a leaf photo <Icon name="arrow-right" /></Link>
          </div>
          {crop && <Media media={{ ...crop, caption: 'My reconstruction of the field workflow. We proposed adding chat later.' }} compact />}
        </article>
        <article id="home-lending" tabIndex={-1} className={styles.decision} aria-labelledby="loans-title">
          <div>
            <p className={styles.byline}>EduLoans <span>CashKaro · Prototype</span></p>
            <h3 id="loans-title">What should an intelligent system do when it doesn’t know enough?</h3>
            <p>While building a prototype to match students with lenders, I found 13 missing thresholds across five lenders. I put those matches on hold. A reviewer had to check the evidence before we could use those rules.</p>
            <Link href="/product/cashkaro-eduloans-policy-workflow" className={styles.caseLink}>Inside the review prototype <Icon name="arrow-right" /></Link>
          </div>
          {inspector && <Media media={{ ...inspector, caption: 'Original interaction prototype — sample data; scripted responses.' }} compact />}
        </article>
        <nav aria-label="More work" className={styles.next}>
          <Link href="/product" className={styles.caseLink}>Explore my work <Icon name="arrow-right" /></Link>
          <Link id="home-trade" href="/product/absolute-silkroute-marketplace" className={styles.caseLink}>Follow a SilkRoute trade <Icon name="arrow-right" /></Link>
          <Link href="/cv" className={styles.caseLink}>Experience <Icon name="arrow-right" /></Link>
        </nav>
      </section>

      <section className={styles.experiment} id="experiments" aria-labelledby="experiments-title">
        <h2 id="experiments-title">Things I couldn’t leave alone.</h2>
        <PlayShelf />
        <nav aria-label="More from the portfolio" className={styles.next}>
          <Link href="/github" className={styles.caseLink}>All my experiments <Icon name="arrow-right" /></Link>
          <Link href="/art" className={styles.caseLink}>My paintings <Icon name="arrow-right" /></Link>
        </nav>
      </section>
    </HomeMotion></main>
    <Footer />
  </PublicShell>;
}
