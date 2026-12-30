export interface EngravingPlate {
  id: string;
  title: string;
  caption: string;
  pageRef: string;
  chapterId: string;
  imageUrl: string;
  svgPreset?: 'landing-jaffa' | 'naura' | 'abu-nabut' | 'ecce-homo';
  historicalNote: string;
}

export interface ChapterPreview {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  dateLocation: string;
  pageRange: string;
  openingQuote: string;
  paragraphs: string[];
  translatorFootnote?: string;
}

export interface RouteStop {
  id: string;
  order: number;
  name: string;
  historicName: string;
  travelMode: string;
  distanceNote: string;
  snippet: string;
  chapterId: string;
  plateId?: string;
}

export interface PurchaseEdition {
  id: string;
  platformName: string;
  editionType: string;
  price: string;
  description: string;
  specs: string[];
  externalUrl: string;
  buttonText: string;
  comingSoonLabel: string;
  enabled: boolean;
  featured?: boolean;
}

export interface ThemeSettings {
  bgCanvas: string;
  bgSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  inkDark: string;
  borderBrass: string;
  fontScale: number;
}

export interface SiteCopy {
  brandMark: string;
  bookTitle: string;
  bookSubtitle: string;
  authorLine: string;
  heroQuote: string;
  heroQuoteSource: string;
  frontispiecePlateId: string;
  aboutHeading: string;
  aboutLead: string;
  aboutParagraphs: string[];
  editionSpecs: Array<{ label: string; value: string }>;
  translatorHeading: string;
  translatorName: string;
  translatorParagraphs: string[];
  proofreadingNote: string;
  contactEmail: string;
  footerColophon: string;
}

export interface SiteContent {
  siteCopy: SiteCopy;
  chapters: ChapterPreview[];
  plates: EngravingPlate[];
  routeStops: RouteStop[];
  editions: PurchaseEdition[];
  theme: ThemeSettings;
  updatedAt: string;
}

export interface DesignAnnotation {
  id: string;
  number: number;
  section: string;
  selector: string;
  elementText: string;
  comment: string;
  xPercent: number;
  yPx: number;
  createdAt: string;
  resolved: boolean;
}

export interface ReaderInquiry {
  id: string;
  name: string;
  email: string;
  topic: 'waitlist' | 'press' | 'scholarly' | 'bulk';
  editionInterest?: string;
  message: string;
  createdAt: string;
}

export interface AuthStatus {
  authenticated: boolean;
  needsSetup: boolean;
  envConfigured: boolean;
  staticHost?: boolean;
}
