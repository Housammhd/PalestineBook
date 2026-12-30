# Palestine: From Jaffa to Jerusalem, Bethlehem, Hebron & Beyond (1893)

Full-stack promotional and editorial website for the first English translation of **František Klement’s** 1893 Czech historical travelogue (*Palestina*, dated May 1893, Jerusalem).

Designed with an **Oriental Historical Elegance** literary aesthetic—warm aged parchment, burnished brass double-line framing, terracotta and cedar olive accents, and classic book typography (*Cormorant Garamond* and *Lora*)—the site pairs an archival reading experience with an integrated Admin CMS and live visual Design Annotation Mode.

---

## Key Features

### Public Editorial Experience
- **Hero & Frontispiece**: Full-width title banner with pull-quote from Klement’s May 1893 foreword, primary purchase and preview CTAs, and an inspectable framed frontispiece engraving (*Kafr Kenna — Cana of Galilee*).
- **About the Chronicle & Translator’s Note**: Two-column editorial overview with archival bibliographic specifications and an admin-editable translator’s note and proofreading status block.
- **Interactive Chapter Spread Reader**: Tabbed book-spread reader featuring drop-cap opening paragraphs, editorial footnotes, and accompanying chapter woodcut plates (*Foreword*, *Chapter I — Jaffa*, *Chapter II — From Jaffa to Jerusalem*, *Chapter III — Jerusalem & Via Dolorosa*).
- **1893 Woodcut Engraving Gallery & Zoom Lightbox**: Filterable plate catalogue with centered uppercase captions, original page references, historical notes, keyboard navigation, and 175% zoom inspection.
- **Interactive 1893 Route Itinerary**: Illustrated 11-station cartographic chart and timeline tracing Klement’s journey from **Jaffa** across the **Plain of Sharon**, **Ramla**, **Lydda**, **Bab el-Wad**, **Abu Ghosh**, **Jerusalem**, **Bethlehem**, **Jericho**, **Nablus**, and **Mount Carmel & Caesarea**.
- **Dynamic Purchase Editions & Waitlist / Inquiry Form**: Cards for digital and print editions driven by backend state, gracefully falling back to a configurable *"Coming Soon — Join the Waitlist"* flow connected to a persistent reader/press inquiry form.

### Admin Editorial Desk (`/admin`) & Design Annotation Mode
- **Buy Links & Pricing Manager**: Add, edit, reorder, enable/disable, or remove external purchase links (Gumroad, Amazon KDP, Lemon Squeezy, or direct press) and waitlist labels.
- **Site Copy & Hero Editor**: Edit book title, subtitle, hero pull-quote, frontispiece plate selection, About copy, Translator’s Note, proofreading note, and contact email.
- **Chapters & Engravings Manager**: Add or edit chapter excerpts, upload plate scans directly to the server (`/api/upload`) or paste verified image URLs, and update captions and page references.
- **Live Theme & Typography Tweaker**: Real-time color pickers for the heritage palette and a reading scale slider with one-click reset to 1893 defaults.
- **Live Design Annotation Mode**: When signed in as Admin, toggle Annotation Mode from the floating toolbar on the live site to click any element, pin numbered visual design notes with section/CSS selector metadata, and copy all notes as a formatted prompt via **Export Notes as Prompt**.
- **Reader Inquiries & Waitlist Inbox**: View and manage waitlist signups, scholarly requests, and press correspondence.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Vite
- **Backend**: Node.js, Express 4 (`tsx` in development, `node` in production)
- **Persistence**: Atomic JSON file storage under `data/` (`content.json`, `annotations.json`, `inquiries.json`, `auth.json`, and `uploads/`)

---

## Getting Started

### Prerequisites
- Node.js 22+
- npm (or Bun)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and configure as needed:
```bash
cp .env.example .env
```

| Variable | Description |
| :--- | :--- |
| `ADMIN_PASSWORD` | Optional passphrase for `/admin`. If left empty, `/admin` presents a one-time **First-Run Admin Setup** screen that securely hashes and saves your chosen passphrase on the server. When set, `ADMIN_PASSWORD` always takes precedence. |
| `PORT` | Server port (defaults to `3000`). |

### 3. Run in Development
Starts the Express API server with Vite middleware on port `3000`:
```bash
npm run dev
```
Open `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the Admin Editorial Desk.

### 4. Build & Run for Production
```bash
npm run build
NODE_ENV=production npm start
```

### Type Checking
```bash
npm run lint
```

---

## REST API Overview

| Method & Route | Access | Description |
| :--- | :--- | :--- |
| `GET /api/content` | Public | Fetch site copy, chapters, plates, route stops, editions, and theme settings |
| `PUT /api/content` | Admin | Validate and persist updated site content and theme settings |
| `POST /api/content/reset` | Admin | Restore default 1893 seed content |
| `GET /api/auth/status` | Public | Check authentication state and whether first-run setup is needed |
| `POST /api/auth/setup` | One-time | Claim initial admin passphrase when `ADMIN_PASSWORD` is unset |
| `POST /api/auth/login` | Public | Authenticate and receive an in-memory Bearer session token |
| `POST /api/auth/logout` | Admin | Revoke current admin session token |
| `POST /api/upload` | Admin | Upload validated plate images (JPEG, PNG, WebP, GIF, up to 5 MB) |
| `GET /uploads/:filename` | Public | Serve uploaded plate scans safely from `data/uploads/` |
| `GET / POST / PATCH / DELETE /api/annotations` | Admin | Manage live visual design notes pinned on public pages |
| `POST /api/inquiries` | Public | Submit waitlist signup or editorial inquiry |
| `GET / DELETE /api/inquiries` | Admin | Review or remove reader inquiries |

---

## Project Structure

```text
├── index.html                        # Entry HTML & Google Fonts (Cormorant Garamond, Lora, IBM Plex Mono)
├── server.ts                         # Express server, API routes, auth, uploads, and Vite/static hosting
├── server/
│   └── defaultContent.ts             # Default 1893 chapters, plates, route itinerary, editions, and palette
├── src/
│   ├── App.tsx                       # Main editorial publication layout & client-side route handling
│   ├── index.css                     # Tailwind CSS v4, custom theme properties, brass frames & drop caps
│   ├── shared/types.ts               # Shared TypeScript interfaces for frontend and backend
│   ├── lib/api.ts                    # Typed REST API client
│   ├── assets/images/                # Restored 1893 woodcut engraving plates
│   └── components/
│       ├── PublicHeader.tsx          # Three-zone top navigation bar & mobile drawer
│       ├── ChapterReaderSection.tsx  # Interactive chapter book-spread reader & filterable plate gallery
│       ├── RouteItinerarySection.tsx # Interactive 1893 cartographic chart & 11-station itinerary
│       ├── EditionsAndInquirySection.tsx # Dynamic purchase editions & waitlist/inquiry form
│       ├── ArchivalPlateVisual.tsx   # Image & custom SVG etching renderer with fallback handling
│       ├── PlateLightbox.tsx         # Zoomable archival plate lightbox modal
│       ├── OrnamentalDivider.tsx     # 19th-century brass geometric divider motif
│       ├── AdminDashboard.tsx        # Tabbed Editorial CMS dashboard & auth screens
│       └── AnnotationOverlay.tsx     # Live visual pin annotation toolbar, drawer & prompt exporter
└── data/                             # Runtime JSON persistence and uploaded plates (gitignored secrets/uploads)
```

---

## Security Notes

- Admin credentials are never stored in client code; first-run passphrases are hashed server-side with salted `crypto.scryptSync`, and `ADMIN_PASSWORD` is verified in constant time.
- Session tokens use `Authorization: Bearer` headers held in client memory rather than `localStorage`.
- Uploaded files are verified by image magic bytes, restricted to `data/uploads/`, and served with `X-Content-Type-Options: nosniff`.
- External edition links and plate image URLs are sanitized server-side to prevent unsafe URI schemes.

---

## License

Editorial content and translations © their respective rights holders. Original 1893 text and engravings by František Klement are historical public-domain works.
