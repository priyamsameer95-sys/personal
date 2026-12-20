export interface WorkCompany {
  id: string;
  name: string;
  period: string;
  role: string;
  summary: string;
  order: number;
  relationship?: string;
}

export const workTypeLabels = {
  delivered: 'Delivered work',
  prototype: 'Prototype',
  proposal: 'Proposal',
  independent: 'Independent exercise',
  community: 'Community work',
  creative: 'Creative work',
  supporting: 'Supporting context',
} as const;

export type WorkType = keyof typeof workTypeLabels;

export interface ExecutiveBrief {
  challenge: string;
  remit: string;
  decision: string;
  impact: string;
}

export interface CaseStudyChart {
  id: string;
  title: string;
  kind: 'comparison' | 'donut' | 'metric';
  unit?: string;
  values: { label: string; value: number }[];
  note: string;
}

export interface CaseStudyVisualSummary {
  title: string;
  summary: string;
  challenge: string;
  role: string;
  decision: string;
  impact: string;
  workflow: {
    label: string;
    steps: { title: string; detail?: string }[];
    note: string;
  };
  charts?: CaseStudyChart[];
}

export interface CaseStudyTable {
  caption: string;
  headers: string[];
  rows: string[][];
  note?: string;
}

export interface CaseStudyOutcome {
  label: string;
  value?: string;
  detail?: string;
}

export interface CaseStudySection {
  id: string;
  title: string;
  body: string[];
  bullets?: string[];
  mediaIds?: string[];
  group?: 'story' | 'detail' | 'reference';
  source?: { label: string; range?: string; date?: string; version?: string; links?: { label: string; href: string }[] };
  tables?: CaseStudyTable[];
  anchorAliases?: string[];
}

export type CaseStudySectionSource = NonNullable<CaseStudySection['source']>;

export interface WorkMediaBase {
  id: string;
  src: string;
  caption: string;
  category?: 'product-screenshot' | 'prototype-screenshot' | 'walkthrough' | 'diagram' | 'illustration' | 'source-document' | 'photograph';
  provenance?: {
    kind: 'historical' | 'current-public' | 'authored' | 'proposal' | 'prototype';
    label: string;
    date?: string;
    sourceUrl?: string;
  };
}

export interface CaseStudyScreenshot extends WorkMediaBase {
  kind: 'image';
  alt: string;
  width?: number;
  height?: number;
}

export interface CaseStudyVideo extends WorkMediaBase {
  kind: 'video';
  title: string;
  poster?: string;
  mime?: string;
  duration?: string;
  transcript?: string;
  captions?: { src: string; language: string; label: string }[];
  frame?: 'portrait';
}

export type CaseStudyMedia = CaseStudyScreenshot | CaseStudyVideo;

export interface CaseStudyChapterGroup {
  id: string;
  title: string;
  sectionIds: string[];
  /** Edited account of these source sections; unique facts remain mapped to the source records. */
  body?: string[];
  mainMediaIds?: string[];
  mainTableCaptions?: string[];
}

export interface CaseStudyPresentation {
  /** Return to this exact project in Work, or the employer in Experience for other studies. */
  workAnchor?: string;
  /** The first chapter is the primary source link. Keep the original sections and citations intact. */
  referenceGuide?: { title: string; chapters: { id: string; title: string }[] };
  decisionBeats: CaseStudyChapterGroup[];
  supportingGroups: CaseStudyChapterGroup[];
  format?: 'case' | 'note' | 'archive';
  resultsTitle?: string;
  reflection?: string;
  suppressPeriod?: boolean;
  periodLabel?: string;
  internalSectionIds?: string[];
  links?: { label: string; href: string }[];
  legacyChapterTargets?: { id: string; sectionId: string }[];
}

export interface CaseStudy {
  id: string;
  slug: string;
  aliases?: string[];
  companyId: string;
  title: string;
  summary: string;
  workType: WorkType;
  executiveBrief: ExecutiveBrief;
  visualSummary?: CaseStudyVisualSummary;
  role: string;
  period: string;
  order: number;
  featured?: boolean;
  featuredOrder?: number;
  primaryMediaIds?: string[];
  presentation?: CaseStudyPresentation;
  status?: 'published' | 'draft';
  heroMediaId?: string;
  outcomes: CaseStudyOutcome[];
  sections: CaseStudySection[];
  media: CaseStudyMedia[];
  relatedSlugs?: string[];
  sourceNotes?: string[];
  engagement?: { title: string; body: string; subject: string };
}

export interface PublishedWorkItem {
  id: string;
  title: string;
  slug: string | null;
  summary: string | null;
  body_markdown: string | null;
  created_at: string;
  media: Array<{ blob_url: string; kind: string; alt_text: string | null }>;
}
