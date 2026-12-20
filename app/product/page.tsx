import type { Metadata } from 'next';
import { groupCaseStudies } from '@/lib/work';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PublicShell from '@/components/PublicShell';
import WorkExplorer, { prepareWorkGroups } from '@/components/work/WorkExplorer';
import explorerStyles from '@/components/work/work-explorer.module.css';
import { breadcrumbs, pageMetadata, serializeJsonLd } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({ path: '/product', title: 'Selected work and the questions behind it', description: 'From UrbanKhet’s first 44 customers to a daily word game for friends, five questions behind what I build and how I run a business.' });

export const revalidate = 0;

export default function ProductWorkPage() {
  const groups = prepareWorkGroups(groupCaseStudies());
  return <PublicShell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Work', path: '/product' }])) }} />
    <Header />
    <main id="main-content">
      <header className={explorerStyles.pageIntro}>
        <h1>Selected work</h1>
      </header>
      <WorkExplorer groups={groups} />
    </main>
    <Footer />
  </PublicShell>;
}
