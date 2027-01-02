import type { SiteContent } from './types.ts';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  siteCopy: {
    brandMark: 'Palestine, 1893',
    bookTitle: 'Palestine: From Jaffa to Jerusalem, Bethlehem, Hebron & Beyond',
    bookSubtitle: 'The First and Only English Translation of the 1893 Travelogue by Austrian Traveler and Writer František Klement',
    authorLine: 'First & Only English Translation · Dated May 1893, Jerusalem',
    heroQuote:
      'In simple and unadorned words, without the traditional and idealized veneer, I have striven to depict this remarkable land exactly as it revealed itself to my eyes.',
    heroQuoteSource: 'From the Author’s Foreword · Jerusalem, May 1893',
    frontispiecePlateId: 'plate-kafr-kenna',
    aboutHeading: 'An Unvarnished Portrait of Late Ottoman Palestine',
    aboutLead:
      'Written on location in Jerusalem in the spring of 1893 by the Austrian traveler and writer František Klement and published as Palestýna, this edition presents the first and only English translation of his travelogue.',
    aboutParagraphs: [
      'Spanning over 240 pages and illustrated with original 1893 woodcut engravings, Klement’s chronicle captures a turning point in Levantine history. Disembarking amidst the perilous reefs of Jaffa just months after the opening of the Jaffa–Jerusalem railway, Klement elected to ride inland on an Arabian stallion—recording the orchards of Sharon, the stone caravanserais of Ramla and Bab el-Wad, the solemn alleys of Jerusalem, and the roads stretching south to Bethlehem and Hebron, east to Jericho, and north through Nablus to Mount Carmel and Caesarea.',
      'Unlike devotional pilgrim manuals of the nineteenth century, the Austrian traveler and writer observed the land with a keen Central European eye: attuned to architecture, local Arabic place names, agricultural rhythms, Ottoman administration, and the quiet dignity of ordinary villagers. Every engraving in this edition has been carefully restored from archival 1893 printings alongside historical captions and page references.',
    ],
    editionSpecs: [
      { label: 'Original Work', value: 'Palestýna (1893) by Austrian traveler & writer František Klement' },
      { label: 'Extent & Format', value: '248 Pages · First & Only English Translation' },
      { label: 'Illustrations', value: 'Original 1893 Woodcut Plates & Frontispiece' },
      { label: 'Geographic Scope', value: 'Jaffa, Jerusalem, Bethlehem, Hebron, Jericho, Nablus & Carmel' },
    ],
    translatorHeading: 'Translator’s Note & Editorial Craft',
    translatorName: 'Editorial & Translation Desk',
    translatorParagraphs: [
      'Translating František Klement’s late nineteenth-century prose into clear, resonant English required balancing period cadence with modern readability. Where Klement employed archaic Central European spellings for Levantine towns, architectural features, and Ottoman customs, we have preserved the flavor of his original voice while harmonizing geographic names for contemporary historians and general readers.',
      'Each chapter excerpt and woodcut plate in this digital monograph mirrors the sequence of the 1893 Prague printing. Footnotes clarify historical distances, Ottoman coinage, and sites altered over the past century, while allowing Klement’s sharp eyewitness testimony to speak without interruption.',
    ],
    proofreadingNote:
      'Edition Status: Complete manuscript proofread against the 1893 first impression; plates digitized at 600 DPI from original rag-paper sheets and restored for print and digital legibility.',
    contactEmail: 'editorial@klement1893.org',
    footerColophon:
      'Set in Cormorant Garamond and Lora after nineteenth-century Central European bookwork. First and only English translation of the 1893 travelogue by Austrian traveler and writer František Klement.',
  },
  chapters: [
    {
      id: 'foreword',
      numeral: 'Foreword',
      title: 'Jerusalem, May 1893',
      subtitle: 'The Author’s Preface to the Reader',
      dateLocation: 'Dated May 1893 · Jerusalem',
      pageRange: 'pp. i–viii',
      openingQuote:
        'Palestine! This name holds immeasurable charm, and an inexpressible longing captivates many a traveler long before the coast of the Levant rises above the sea.',
      paragraphs: [
        'Palestine! This name holds immeasurable charm, and an inexpressible longing captivates many a heart when first the low golden dunes of the Levantine coast emerge from the mist of the Mediterranean. Yet those who have written of this land have too often dressed it either in gilded legend or in hasty disappointment, concealing the living country behind a veil of borrowed phrases.',
        'In simple and unadorned words, without the traditional and idealized veneer, I have striven to set down what I beheld along the highways and mountain paths between Jaffa, Jerusalem, Bethlehem, Hebron, Jericho, and the northern ridges of Galilee. Every sketch recorded in these pages was gathered in the saddle or by lamplight in quiet stone courtyards, while the impression remained sharp and uncorrupted by distance.',
        'May these chapters—accompanied by faithful engravings of its towns, wells, towers, and sanctuaries—offer the reader an honest companion through a land where antiquity and everyday life walk shoulder to shoulder.',
      ],
      translatorFootnote:
        'Klement signed the original Czech preface in Jerusalem in May 1893, shortly before returning north toward Mount Carmel and embarking from Haifa.',
    },
    {
      id: 'chapter-1',
      numeral: 'Chapter I',
      title: 'Jaffa',
      subtitle: 'Harbor Reefs, Orange Groves & Simon the Tanner’s Courtyard',
      dateLocation: 'Mediterranean Coast · Ottoman Sanjak of Jerusalem',
      pageRange: 'pp. 11–36',
      openingQuote:
        'From a distance, emerging freely from the sea and partially veiled in the shimmering morning light of the Orient, Jaffa looks truly magnificent.',
      paragraphs: [
        'From a distance, emerging freely from the sea and partially veiled in the shimmering morning light of the Orient, Jaffa looks truly magnificent. Built in rising tiers upon a steep limestone promontory, its flat-roofed dwellings catch the early sun while dark green belts of orange, citron, and palm groves encircle the landward walls with a fragrance carried far across the water.',
        'No steamer dares anchor close to shore, for a jagged barrier of submerged reefs guards the old basin. Instead, sturdy Arab boatmen—famous across the eastern Mediterranean for their nerve and timing—drive their broad wooden launches through a narrow gap in the foaming surf, lifting passengers and trunks onto the stone quay amid a chorus of cries in Arabic, Greek, and Turkish.',
        'Wandering through the steep, arched lanes of the upper town, one reaches the quiet courtyard ascribed to Simon the Tanner. Beside an ancient stone cistern shaded by a broad fig tree, a weathered exterior stair ascends to the flat parapet overlooking the restless blue sea—unchanged in spirit across the centuries.',
      ],
      translatorFootnote:
        'In 1893 Jaffa remained the principal maritime gateway to Jerusalem, famous throughout Europe for its thick-skinned Shamouti oranges exported from these surrounding groves.',
    },
    {
      id: 'chapter-2',
      numeral: 'Chapter II',
      title: 'From Jaffa to Jerusalem',
      subtitle: 'Across the Plain of Sharon, Ramla & the Ascent of Bab el-Wad',
      dateLocation: 'Jaffa Road · Plain of Sharon to the Judean Hills',
      pageRange: 'pp. 37–82',
      openingQuote:
        'A sturdy Arabian stallion—always the most welcome means of transportation—carried us to the Holy City in 11 hours.',
      paragraphs: [
        'A sturdy Arabian stallion—always the most welcome means of transportation—carried us to the Holy City in 11 hours. Though the newly laid iron railway now whistles across the coastal plain, the rider who takes the old carriage road perceives every turn of soil, every orchard wall of prickly pear, and the slow creaking of the wooden na’ura water wheels lifting cool water from deep stone wells.',
        'Scarcely beyond the outer gardens stands the domed fountain and tomb of Abu Nabut, a gracious wayside monument shaded by sycamores where muleteers pause to water their beasts. Further across the fertile plain of Sharon rises the unmistakable square silhouette of the Tower of the Forty Martyrs at Ramle, keeping solemn watch above vaulted ruins and silver olive groves.',
        'At Bab el-Wad—the Gate of the Valley—the broad plain closes abruptly into stony limestone defiles. Here the road begins its steep, winding climb into the Judean highlands, passing solitary wayside inns and terraced hills toward Abu Ghosh until, at last, the crenellated walls of Jerusalem appear upon the ridge.',
      ],
      translatorFootnote:
        'The Jaffa–Jerusalem railway opened in September 1892, less than a year before Klement’s journey; Klement describes both the iron road and the traditional 11-hour horseback route.',
    },
    {
      id: 'chapter-3',
      numeral: 'Chapter III',
      title: 'Jerusalem & Via Dolorosa',
      subtitle: 'The Noble Sanctuary, Qaitbay’s Fountain & the Ecce Homo Arch',
      dateLocation: 'Jerusalem · Within the Old City Walls',
      pageRange: 'pp. 83–142',
      openingQuote:
        'Jerusalem wears an expression of solemn gravity, furrowed by millennia of conflict and devotion.',
      paragraphs: [
        'Jerusalem wears an expression of solemn gravity, furrowed by millennia of conflict and devotion. Within its golden-grey ramparts, vaulted bazaars plunge into cool shadow while narrow cobbled alleys twist beneath flying stone buttresses, echoing with the footsteps of pilgrims, water-carriers, and merchants from every corner of the Ottoman provinces.',
        'Stepping onto the broad stone esplanade of the Haram al-Sharif, the traveler is struck by sudden stillness and noble proportion. Beside slender cypresses rises the intricately carved dome of the Fountain of Qaitbay—a masterpiece of Mamluk stone lacework—facing the octagonal majesty of Omar’s Mosque, whose glazed tiles shimmer softly against the Judean sky.',
        'Northward along the narrow lane known as the Via Dolorosa, a worn Roman stone arch spans the street between convent walls. Known to generations as the Ecce Homo Arch, its quiet masonry anchors the bustling quarter in memory, inviting the unhurried observer to pause amid the shifting light of afternoon.',
      ],
      translatorFootnote:
        'Following nineteenth-century European travel literature, Klement refers to the Dome of the Rock as “Omar’s Mosque” (Mešita Omarova) while describing Sabil Qaitbay in architectural detail.',
    },
  ],
  plates: [
    {
      id: 'plate-kafr-kenna',
      title: 'Kafr Kenna (Cana of Galilee)',
      caption: 'KAFR KENNA (CANA OF GALILEE)',
      pageRef: 'Frontispiece',
      chapterId: 'foreword',
      imageUrl: '/src/assets/images/plate_kafr_kenna_1798553299710.jpg',
      historicalNote:
        'Frontispiece engraving of the Galilean hillside village of Kafr Kenna, depicting stone dwellings, cypresses, prickly pear thickets, and villagers drawing water at the ancient spring.',
    },
    {
      id: 'plate-jaffa-view',
      title: 'A View of the City of Jaffa',
      caption: 'A VIEW OF THE CITY OF JAFFA',
      pageRef: 'Plate I · p. 14',
      chapterId: 'chapter-1',
      imageUrl: '/src/assets/images/plate_jaffa_view_1798553300122.jpg',
      historicalNote:
        'Coastal panorama of Jaffa seen from the sea approach, illustrating the terraced limestone hill, harbor bastion, and wooden landing boats threading the reefs.',
    },
    {
      id: 'plate-landing-jaffa',
      title: 'Landing in Jaffa',
      caption: 'LANDING IN JAFFA',
      pageRef: 'Plate II · p. 19',
      chapterId: 'chapter-1',
      imageUrl: '',
      svgPreset: 'landing-jaffa',
      historicalNote:
        'Archival etching study of boatmen maneuvering a broad-beamed wooden landing skiff through the notorious submerged rocks outside Jaffa’s quay.',
    },
    {
      id: 'plate-simon-tanner',
      title: 'The Courtyard of Simon the Tanner’s House',
      caption: "THE COURTYARD OF SIMON THE TANNER'S HOUSE",
      pageRef: 'Plate III · p. 27',
      chapterId: 'chapter-1',
      imageUrl: '/src/assets/images/plate_simon_tanner_1798553300002.jpg',
      historicalNote:
        'Interior stone courtyard in upper Jaffa with its vaulted sandstone arches, fig tree, cistern well, and exterior staircase looking out toward the Mediterranean.',
    },
    {
      id: 'plate-naura',
      title: 'Water Pump (Na’ura)',
      caption: "WATER PUMP (NA'URA)",
      pageRef: 'Plate IV · p. 42',
      chapterId: 'chapter-2',
      imageUrl: '',
      svgPreset: 'naura',
      historicalNote:
        'Traditional animal-driven wooden irrigation wheel (na’ura) used throughout the orange orchards of Jaffa and the Plain of Sharon in the 1890s.',
    },
    {
      id: 'plate-abu-nabut',
      title: 'The Tomb and Well of Abu Nabut',
      caption: 'THE TOMB AND WELL OF ABU NABUT',
      pageRef: 'Plate V · p. 48',
      chapterId: 'chapter-2',
      imageUrl: '',
      svgPreset: 'abu-nabut',
      historicalNote:
        'The domed early nineteenth-century Ottoman sabil (public fountain) erected by Governor Muhammad Agha Abu Nabut along the road leaving Jaffa toward Ramla.',
    },
    {
      id: 'plate-ramle-tower',
      title: 'The Tower of the 40 Martyrs in Ramle',
      caption: 'THE TOWER OF THE 40 MARTYRS IN RAMLE',
      pageRef: 'Plate VI · p. 56',
      chapterId: 'chapter-2',
      imageUrl: '/src/assets/images/plate_ramle_tower_1798553301328.jpg',
      historicalNote:
        'The towering fourteenth-century Mamluk square minaret of the White Mosque at Ramle, admired by Klement as the commanding landmark of the coastal plain.',
    },
    {
      id: 'plate-bab-el-wad',
      title: 'The Road to Bab el-Wad',
      caption: 'THE ROAD TO BAB EL-WAD',
      pageRef: 'Plate VII · p. 69',
      chapterId: 'chapter-2',
      imageUrl: '/src/assets/images/plate_bab_el_wad_1798553302365.jpg',
      historicalNote:
        'Riders on Arabian horses entering the rocky mountain defile of Bab el-Wad (“Gate of the Valley”) past the stone wayside inn on the climb to Jerusalem.',
    },
    {
      id: 'plate-jerusalem-qait',
      title: 'The Qait Fountain and Omar’s Mosque',
      caption: "THE QAIT FOUNTAIN AND OMAR'S MOSQUE",
      pageRef: 'Plate VIII · p. 98',
      chapterId: 'chapter-3',
      imageUrl: '/src/assets/images/plate_jerusalem_qait_1798553300709.jpg',
      historicalNote:
        'Architectural view of Sabil Qaitbay with its arabesque stone cupola beside the Haram al-Sharif arcades and the Dome of the Rock in Jerusalem.',
    },
    {
      id: 'plate-ecce-homo',
      title: 'Via Dolorosa: The "Ecce Homo" Arch',
      caption: 'VIA DOLOROSA: THE "ECCE HOMO" ARCH',
      pageRef: 'Plate IX · p. 114',
      chapterId: 'chapter-3',
      imageUrl: '',
      svgPreset: 'ecce-homo',
      historicalNote:
        'Study of the weathered Roman stone arch spanning the cobbled street of the Via Dolorosa in Jerusalem’s Old City.',
    },
  ],
  routeStops: [
    {
      id: 'stop-jaffa',
      order: 1,
      name: 'Jaffa',
      historicName: 'Yafa · Port of Arrival',
      travelMode: 'Steamship & Landing Boat',
      distanceNote: 'Day 1 · 0 km',
      snippet:
        'Disembarking through the foaming harbor reefs beneath terraced limestone walls, Klement explores the fragrant citrus gardens, crowded spice bazaars, and Simon the Tanner’s sea-facing courtyard.',
      chapterId: 'chapter-1',
      plateId: 'plate-jaffa-view',
    },
    {
      id: 'stop-sharon',
      order: 2,
      name: 'Plain of Sharon',
      historicName: 'Coastal Orchards & Villages',
      travelMode: 'Arabian Horseback',
      distanceNote: '1.5 hrs inland',
      snippet:
        'Leaving the sea behind, the road winds between dense hedges of prickly pear, creaking wooden na’ura water pumps, and the domed wayside sabil of Abu Nabut.',
      chapterId: 'chapter-2',
      plateId: 'plate-naura',
    },
    {
      id: 'stop-ramla',
      order: 3,
      name: 'Ramla',
      historicName: 'Ramle · Mamluk Crossroads',
      travelMode: 'Horseback Caravan',
      distanceNote: '3.5 hrs from Jaffa',
      snippet:
        'Dominated by the soaring square Tower of the Forty Martyrs, Ramla served as the vital midpoint resting town amid olive groves and vaulted medieval cisterns.',
      chapterId: 'chapter-2',
      plateId: 'plate-ramle-tower',
    },
    {
      id: 'stop-lydda',
      order: 4,
      name: 'Lydda',
      historicName: 'Al-Ludd · St. George’s Town',
      travelMode: 'Side Excursion by Horse',
      distanceNote: '45 min north of Ramla',
      snippet:
        'Set amidst ancient olive orchards just north of Ramla, Klement notes the venerable church of St. George, lively village market, and quiet stone alleys.',
      chapterId: 'chapter-2',
    },
    {
      id: 'stop-bab-el-wad',
      order: 5,
      name: 'Bab el-Wad',
      historicName: 'Gate of the Valley',
      travelMode: 'Mountain Ascent',
      distanceNote: '6.5 hrs · 300 m elevation',
      snippet:
        'Where the fertile coastal plain gives way abruptly to rugged Judean limestone gorges, travelers rest their horses at the stone wayside inn before tackling the steep mountain pass.',
      chapterId: 'chapter-2',
      plateId: 'plate-bab-el-wad',
    },
    {
      id: 'stop-abu-ghosh',
      order: 6,
      name: 'Abu Ghosh',
      historicName: 'Qaryat al-Inab',
      travelMode: 'Highland Road',
      distanceNote: '8.5 hrs · Terraced Hills',
      snippet:
        'Nestled in a green mountain hollow known for vineyards and springs, Klement recalls the famed local chieftains who once guarded the Jerusalem road and inspects its Crusader church.',
      chapterId: 'chapter-2',
    },
    {
      id: 'stop-jerusalem',
      order: 7,
      name: 'Jerusalem',
      historicName: 'Al-Quds · Dated May 1893',
      travelMode: 'Arrival at Jaffa Gate',
      distanceNote: '11 hrs total · 760 m elevation',
      snippet:
        'Entering through the bustling Jaffa Gate, Klement spends weeks documenting the solemn stone quarters, the Haram al-Sharif, Qaitbay’s carved fountain, and the Via Dolorosa.',
      chapterId: 'chapter-3',
      plateId: 'plate-jerusalem-qait',
    },
    {
      id: 'stop-bethlehem',
      order: 8,
      name: 'Bethlehem',
      historicName: 'Bayt Lahm & Hebron Road',
      travelMode: 'Southern Ridge Ride',
      distanceNote: '2 hrs south of Jerusalem',
      snippet:
        'Descending past Rachel’s Tomb along terraced olive slopes, Klement marvels at Bethlehem’s stone craftsmanship, mother-of-pearl workshops, and the ancient road continuing onward to Hebron.',
      chapterId: 'chapter-3',
    },
    {
      id: 'stop-jericho',
      order: 9,
      name: 'Jericho',
      historicName: 'Jordan Valley & Dead Sea',
      travelMode: 'Escorted Desert Ride',
      distanceNote: '8 hrs east · Descent to −250 m',
      snippet:
        'Plunging through the stark ochre wilderness of Wadi Qelt toward the tropical oasis of Jericho and the shimmering salt waters of the Dead Sea.',
      chapterId: 'chapter-3',
    },
    {
      id: 'stop-nablus',
      order: 10,
      name: 'Nablus',
      historicName: 'Between Gerizim & Ebal',
      travelMode: 'Northern Highland Trail',
      distanceNote: '2 days north of Jerusalem',
      snippet:
        'Cradled in a well-watered valley famous for olive-oil soap works and vaulted stone souks, Nablus forms the vibrant commercial bridge between Judea and Galilee.',
      chapterId: 'foreword',
    },
    {
      id: 'stop-carmel',
      order: 11,
      name: 'Mount Carmel & Caesarea',
      historicName: 'Galilee Ridge to the Sea',
      travelMode: 'Northern Coastal Circuit',
      distanceNote: 'Final Leg · Mediterranean Coast',
      snippet:
        'Passing through Kafr Kenna and the wooded heights of Mount Carmel overlooking Haifa Bay, Klement concludes his chronicle along the ruined Roman harbor stones of Caesarea.',
      chapterId: 'foreword',
      plateId: 'plate-kafr-kenna',
    },
  ],
  editions: [
    {
      id: 'edition-ebook',
      platformName: 'Gumroad Digital Press',
      editionType: 'Searchable E-Book (PDF & EPUB)',
      price: '$14',
      description:
        'Complete 248-page first English translation with high-resolution restored 1893 woodcut plates, linked historical footnotes, and full-text search across every chapter and place name.',
      specs: ['DRM-Free Archival PDF & Reflowable EPUB', '600 DPI Restored Woodcut Plates', 'Instant Digital Delivery'],
      externalUrl: 'https://gumroad.com',
      buttonText: 'Buy E-Book on Gumroad',
      comingSoonLabel: 'Coming Soon — Join the Waitlist',
      enabled: true,
      featured: false,
    },
    {
      id: 'edition-paperback',
      platformName: 'Amazon KDP',
      editionType: 'Trade Paperback Print Edition',
      price: '$26',
      description:
        'Faithfully typeset in traditional literary proportions on warm cream paper stock, preserving František Klement’s chapter ornaments, drop caps, and framed plate gallery.',
      specs: ['248 Pages · 6 × 9 in Literary Format', 'Cream Archival Paper · Matte Cover', 'Worldwide Print Distribution'],
      externalUrl: 'https://www.amazon.com',
      buttonText: 'Order Paperback on Amazon',
      comingSoonLabel: 'Coming Soon — Join the Waitlist',
      enabled: true,
      featured: true,
    },
    {
      id: 'edition-hardcover',
      platformName: 'Direct Press · Lemon Squeezy',
      editionType: 'Clothbound Collector’s Hardcover',
      price: '$44',
      description:
        'Limited first-printing linen hardcover featuring brass-toned foil titling, sewn signatures, ribbon bookmark, and an archival fold-out 1893 Palestine itinerary sheet.',
      specs: ['Smythe-Sewn Linen Binding', 'Fold-Out 1893 Route Map Insert', 'Numbered First English Printing'],
      externalUrl: '',
      buttonText: 'Reserve Collector’s Hardcover',
      comingSoonLabel: 'Coming Soon — Join the Waitlist',
      enabled: true,
      featured: false,
    },
  ],
  theme: {
    bgCanvas: '#F7F1E3',
    bgSecondary: '#EFE6D5',
    accentPrimary: '#9E4A36',
    accentSecondary: '#3D4C3A',
    inkDark: '#222629',
    borderBrass: '#C59B48',
    fontScale: 1,
  },
  updatedAt: '2026-01-01T00:00:00.000Z',
};
