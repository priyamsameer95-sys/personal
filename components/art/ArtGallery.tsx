import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import Media from '@/components/work/Media';
import Icon from '@/components/Icon';
import styles from './art-gallery.module.css';

export interface ArtCollection {
  id: string;
  title: string;
  description?: string;
}

export interface ArtImage {
  src: string;
  previewSrc?: string;
  alt: string;
  width: number;
  height: number;
}

export interface Artwork {
  id: string;
  title: string;
  description: string;
  statement?: string;
  collectionId: string;
  sourcePage: number;
  medium?: string;
  dimensions?: string;
  image: ArtImage;
  detailImages?: Array<ArtImage & { caption?: string; sourcePage?: number }>;
}

function detailPreview(image: ArtImage): string {
  if (image.previewSrc) return image.previewSrc;
  const { props } = getImageProps({
    src: image.src, alt: image.alt,
    width: 280, height: Math.round(280 * image.height / image.width),
  });
  return props.src;
}

export default function ArtGallery({ collections, works }: { collections: ArtCollection[]; works: Artwork[] }) {
  const groups = collections
    .map((collection) => ({ collection, works: works.filter((work) => work.collectionId === collection.id) }))
    .filter((group) => group.works.length > 0);

  if (groups.length === 0) return null;
  const sequence = groups.flatMap(group => group.works);

  return (
    <div className={styles.gallery}>
      <nav id="artworks" tabIndex={-1} className={styles.index} aria-label="Paintings">
        {sequence.map((work) => <a key={work.id} href={`#${work.id}`} className={styles.indexWork}>
          <Image src={work.image.previewSrc || work.image.src} width={176} height={Math.round(176 * work.image.height / work.image.width)} alt="" />
          <span>{work.title}</span>
        </a>)}
        {groups.length > 1 && groups.map(({ collection }) => (
          <a key={collection.id} href={`#collection-${collection.id}`} className={styles.collectionLink}>{collection.title}</a>
        ))}
      </nav>

      {groups.map(({ collection, works: groupWorks }) => (
        <section key={collection.id} id={`collection-${collection.id}`} tabIndex={-1} className={styles.collection} aria-labelledby={`collection-title-${collection.id}`}>
          <header className={groups.length > 1 || collection.description ? styles.collectionHeader : 'sr-only'}>
            <div>
              <h2 id={`collection-title-${collection.id}`}>{collection.title}</h2>
              {collection.description && <p>{collection.description}</p>}
            </div>
          </header>

          <div className={styles.works}>
            {groupWorks.map((work) => {
              const position = sequence.indexOf(work);
              const previous = sequence[position - 1];
              const next = sequence[position + 1];
              return (
                <article id={work.id} key={work.id} tabIndex={-1} className={styles.work} aria-labelledby={`artwork-title-${work.id}`} data-source-page={work.sourcePage}>
                  <nav className={styles.adjacent} aria-label={`Browse paintings from ${work.title}`}>
                    <a href="#artworks">All paintings <Icon name="arrow-up" /></a>
                    <div className={styles.pager}>
                      {previous && <a href={`#${previous.id}`} rel="prev" aria-label={`Previous painting, ${previous.title}`}><Icon name="arrow-left" /><span>Previous</span></a>}
                      <span>{position + 1} of {sequence.length}</span>
                      {next && <a href={`#${next.id}`} rel="next" aria-label={`Next painting, ${next.title}`}><span>Next</span><Icon name="arrow-right" /></a>}
                    </div>
                    <Link href="/product" className={styles.productLink}>View product work <Icon name="arrow-right" /></Link>
                  </nav>
                  <header className={styles.caption}>
                    <h3 id={`artwork-title-${work.id}`}>{work.title}</h3>
                    {(work.medium || work.dimensions) && <p className={styles.metadata}>{[work.medium, work.dimensions].filter(Boolean).join(' · ')}</p>}
                    {work.description && <p className={styles.description}>{work.description}</p>}
                  </header>
                  <div className={styles.painting}>
                    <Media priority={position === 0} previewSrc={work.image.previewSrc} media={{ id: work.id, kind: 'image', src: work.image.src, alt: work.image.alt, width: work.image.width, height: work.image.height, caption: '' }} />
                  </div>
                  {(work.statement || Boolean(work.detailImages?.length)) && (
                    <div className={styles.notes}>
                      {work.statement && <div className={styles.statement}><h4>Artist’s note</h4>{work.statement.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>}
                      {work.detailImages && work.detailImages.length > 0 && <div className={styles.detailImages}>
                        {work.detailImages.map((detail, index) => (
                          <div key={detail.src} className={styles.detail} data-source-page={detail.sourcePage}>
                            <Media previewSrc={detailPreview(detail)} media={{ id: `${work.id}-detail-${index + 1}`, kind: 'image', src: detail.src, alt: detail.alt, width: detail.width, height: detail.height, caption: detail.caption || detail.alt }} />
                          </div>
                        ))}
                      </div>}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
