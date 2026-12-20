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

const description = 'I founded UrbanKhet, built tools for farmers and traders, and now lead lending products at CashKaro. Here are the questions behind my work, experiments and paintings.';
const title = 'Priyam Sameer — I like figuring things out.';
export const metadata: Metadata = pageMetadata({ path: '/', title, description });
function asset(slug: string, id: string): CaseStudyMedia | undefined {
  return findCaseStudy(slug)?.media.find(media => media.id === id);
}

export default function HomePage() {
  const storefront = asset('urbankhet-farm-to-fork', 'urbankhet-storefront-excerpt');
  const silkRoute = asset('absolute-silkroute-marketplace', 'workflow-diagram');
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
            <p>I started with an idea for growing food on rooftops. I ended up finding growers, signing up our first 44 customers myself and figuring out how to get fresh produce to their doors.</p>
            <Link href="/product/urbankhet-farm-to-fork" className={styles.caseLink}>How I built UrbanKhet <Icon name="arrow-right" /></Link>
          </div>
          {storefront && <Media media={{ ...storefront, caption: 'On our original storefront, you could pick a pack and a delivery date.' }} compact />}
        </article>
        <article id="home-agriculture" tabIndex={-1} className={styles.decision} aria-labelledby="crop-title">
          <div>
            <p className={styles.byline}>Crop-health AI <span>Absolute</span></p>
            <h3 id="crop-title">What if the sick plant is in a field with no signal?</h3>
            <p>The best time to photograph a leaf is when you’re standing next to it. I worked with engineers and agronomists so farmers could take the photo offline. Diagnosis could wait until the phone reconnected.</p>
            <Link href="/product/absolute-crop-health-ai" className={styles.caseLink}>Follow a leaf photo <Icon name="arrow-right" /></Link>
          </div>
          {crop && <Media media={{ ...crop, caption: 'I’ve reconstructed the steps here. The chat feature was a proposal.' }} compact />}
        </article>
        <article id="home-trade" tabIndex={-1} className={styles.decision} aria-labelledby="silkroute-title">
          <div>
            <p className={styles.byline}>SilkRoute <span>Absolute</span></p>
            <h3 id="silkroute-title">Why would a trader want to talk before checking out?</h3>
            <p>Talking to traders taught me how much of a deal gets settled after someone sees the price. I made sure the terms they negotiated stayed with the order through payment and shipment.</p>
            <p className={styles.tradeResult}>SilkRoute reported <strong>$100M in trade value</strong> across the marketplace in nine months.</p>
            <Link href="/product/absolute-silkroute-marketplace" className={styles.caseLink}>Follow a SilkRoute trade <Icon name="arrow-right" /></Link>
          </div>
          {silkRoute && <Media media={{ ...silkRoute, caption: 'A reconstruction of how a trade went from listing to settlement.' }} compact />}
        </article>
      </section>

      <aside className={styles.experiment}>
        <p>Could two friends play the same word game every day without sharing a code? I used the date.</p>
        <Link href="/github#project-scrambl" className={styles.caseLink}>Try Scrambl <Icon name="arrow-right" /></Link>
      </aside>
      <nav aria-label="More from the portfolio" className={styles.next}>
        <Link href="/product" className={styles.caseLink}>More of my work <Icon name="arrow-right" /></Link>
        <Link href="/cv" className={styles.caseLink}>Experience <Icon name="arrow-right" /></Link>
        <Link href="/github" className={styles.caseLink}>Experiments <Icon name="arrow-right" /></Link>
        <Link id="home-lending" href="/product/cashkaro-college-money-education-loans" className={styles.caseLink}>Lending at College.money <Icon name="arrow-right" /></Link>
      </nav>
    </HomeMotion></main>
    <Footer />
  </PublicShell>;
}
