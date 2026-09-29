# RecoverIndia.Org — Project Context for Claude Code

## What this project is
A rehab center directory for India, modeled after recovery.com. Users can search, filter, and browse rehabilitation centers. Content is managed via Django admin and Wagtail CMS.

---

## Repositories

| Repo | Purpose | Local path |
|------|---------|------------|
| `anilarya1947/retreatindia` | Next.js frontend | wherever you cloned it |
| `anilarya1947/retreat-backend` | Django backend | wherever you cloned it |

Both are deployed on **Railway**. Push to `main` → auto-deploys.

---

## Tech Stack

### Frontend
- **Next.js 16.2.6** — App Router, SSG + ISR
- **TypeScript**
- **Tailwind CSS 4.x**
- **Node.js 20 LTS** (required — v25 breaks things)
- Key libs: `lucide-react`, `next/image`

### Backend
- **Python 3.12** (required — 3.13/3.14 breaks django-redis and other packages)
- **Django 5.x** + **Django REST Framework**
- **Wagtail CMS** — blog posts, city/treatment/SEO landing pages
- **PostgreSQL** — main database
- **Redis** — cache + Celery broker
- **Celery** — async email/WhatsApp notifications
- **Whitenoise** — static file serving in production
- Virtual env: `venv312`

### Infrastructure
- **Railway** — hosts frontend, backend, PostgreSQL, Redis
- **Wasabi S3** (Mumbai `ap-south-1`) — media/image storage
- **Cloudflare CDN** — in front of Wasabi

---

## Brand Colors
```
#318bb0   — primary blue (titles, buttons, links)
#3bb89b   — teal green (checkmarks, accents)
#50cfbe   — lighter teal (icon buttons)
#69cfbb   — teal icon backgrounds
#38b579   — price/money green
#f2e9d8 → #f7f2e8  — header gradient background
#8e8070   — nav menu text color
#4f3f2c   — breadcrumb brown
#faf8f5   — page background cream
```

---

## URL Structure

```
/                          → Homepage
/search                    → Search page (full filters, no hero)
/[slug]                    → Handles 3 types (checked in order):
                             1. CityLandingPage (Wagtail)
                             2. SEOLandingPage (Wagtail)
                             3. RehabCenter detail (Django)
/treatment/[slug]          → Treatment landing page (Wagtail)
/blog                      → Blog listing
/blog/[slug]               → Single blog post
```

---

## Django Backend Structure

```
retreat-backend/
├── core/               — Django settings, urls, celery
├── listings/           — RehabCenter model, API views, serializers
├── contact/            — Contact form, Celery tasks
├── blog/               — Wagtail blog models
└── landing/            — Wagtail landing page models
```

### Key Models

**`listings/models.py` — RehabCenter fields:**
- Basic: `name`, `slug`, `mobile`, `mobile_alternate`, `email`, `district`, `state`, `city`, `address`
- Type: `centre_type` (luxury-wellness / clinical-rehab / wellness-clinical)
- Content: `about` (300+ words), `short_description`, `certified_from`
- Program: `experience_years`, `program_duration_min`, `program_duration_max`, `occupancy`
- JSON fields (checkboxes in admin): `languages`, `surroundings`, `treatments`, `patient_profiles`, `main_facilities`, `in_room_facilities`, `center_facilities`, `activities`
- Relations: `treatment_types` (FK to TreatmentType), `amenities` (FK to Amenity)
- Media: photos via `RehabCenterPhoto`, team via `RehabCenterTeamMember`, about sections via `RehabCenterAboutSection`
- Price: `price_range` (lt2/2to3/3to4/4to5/gt5)
- Status: `featured`, `verified`, `insurance_accepted`

**`landing/models.py` — Wagtail page types:**
- `CityLandingPage` — city pages e.g. `/new-delhi`, has `default_city` to pre-filter listings
- `TreatmentLandingPage` — treatment pages e.g. `/treatment/alcohol-addiction`
- `SEOLandingPage` — rich SEO pages with hero, multiple content sections, selected rehab IDs, FAQs

### API Endpoints
```
GET /api/listings/              — list with search/filter params
GET /api/listings/<slug>/       — single center detail
GET /api/listings/by-id/<id>/   — single center by ID
GET /api/treatments/            — all treatment types
GET /api/amenities/             — all amenities
GET /api/filters/               — available filter options (only those with listings)
POST /api/contact/              — submit enquiry form
GET /api/v2/pages/              — Wagtail pages API
GET /api/docs/                  — Swagger UI
GET /cms/                       — Wagtail admin
GET /django-admin/              — Django admin
```

### Filter params for `/api/listings/`:
- `q` — text search
- `treatment` — treatment slug
- `price` — price key (lt2/2to3 etc.)
- `category` — centre_type value
- `surrounding` — surroundings JSON contains
- `pk` — filter by ID
- `featured=true`

---

## Frontend Structure

```
retreatindia/
├── src/
│   ├── app/
│   │   ├── (frontend)/         — not used (moved to root)
│   │   ├── [slug]/page.tsx     — handles city pages, SEO pages, rehab detail
│   │   ├── treatment/[slug]/   — treatment landing pages
│   │   ├── search/page.tsx     — search page
│   │   └── blog/               — blog pages
│   ├── components/
│   │   ├── home/               — Header, Hero, Footer, FeaturedRehabs, Blogs, etc.
│   │   ├── rehabs/             — RehabCard, RehabGallery, RehabMainDetails, RehabSidebar, ListingSection
│   │   └── landing/            — LandingHero, LandingListings, LandingFAQ, HeaderBanner
│   └── lib/
│       └── api.ts              — fetch helpers
└── public/
    └── images/homepage/        — logo, banner, icons
```

### Key components

| Component | Purpose |
|-----------|---------|
| `Header` | Sticky nav with Treatment mega menu, `#318bb0` dropdown |
| `Hero` | Banner with search popup (locations, conditions, profiles) |
| `ListingSection` | Full filter sidebar + listings + right sidebar (search page) |
| `RehabCard` | Shared card — 1 large image + 2 stacked, open layout |
| `RehabGallery` | Detail page photo grid + lightbox |
| `RehabMainDetails` | Full detail — about, highlights, treatments, facilities, team, FAQs |
| `RehabSidebar` | Sticky sidebar — contact, price, inquiry form |
| `HeaderBanner` | City landing page hero with trust bar |

---

## Environment Variables

### Backend (`.env` / Railway variables)
```
SECRET_KEY=
DEBUG=False
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
ALLOWED_HOSTS=retreatindia-frontend-production.up.railway.app,localhost
CORS_ALLOWED_ORIGINS=https://retreatindia-front-production.up.railway.app
WAGTAILADMIN_BASE_URL=https://retreatindia-frontend-production.up.railway.app
NIXPACKS_PYTHON_VERSION=3.12
```

### Frontend (`.env.local` / Railway variables)
```
NEXT_PUBLIC_API_URL=https://retreatindia-frontend-production.up.railway.app
```

---

## Railway Deployment

| Service | Railway name |
|---------|-------------|
| Django backend | retreatindia-frontend |
| Next.js frontend | retreatindia-front |
| PostgreSQL | Postgres |
| Redis | Redis |

**Backend start command:**
```
python manage.py collectstatic --noinput && python manage.py migrate && gunicorn core.wsgi:application --bind 0.0.0.0:$PORT
```

**Production URLs:**
- Backend: `https://retreatindia-frontend-production.up.railway.app`
- Frontend: `https://retreatindia-front-production.up.railway.app`
- Wagtail admin: `https://retreatindia-frontend-production.up.railway.app/cms/`
- Django admin: `https://retreatindia-frontend-production.up.railway.app/django-admin/`

---

## Common Tasks

**Run locally — backend:**
```bash
cd retreat-backend
venv312\Scripts\activate       # Windows
source venv312/bin/activate    # Mac
python manage.py runserver
# Also run: redis-server (separate terminal)
# Also run: celery -A core worker --loglevel=info (separate terminal)
```

**Run locally — frontend:**
```bash
cd retreatindia
npm run dev
```

**After model changes:**
```bash
python manage.py makemigrations
python manage.py migrate
```

**Deploy:**
```bash
git add .
git commit -m "your message"
git push  # Railway auto-deploys
```

---

## Important Notes

- `api_fields` must be defined on Wagtail models for fields to appear in the API
- `treatment_types` is a ManyToMany field — use checkboxes in admin via `forms.ModelMultipleChoiceField` with `CheckboxSelectMultiple`
- JSON fields (`surroundings`, `treatments`, `patient_profiles` etc.) use `MultiCheckboxField` in admin
- The `[slug]/page.tsx` tries CityLandingPage → SEOLandingPage → RehabCenter detail in that order
- `SEOLandingPage` uses `selected_rehab_ids` (JSON list of IDs) — fetch via `/api/listings/by-id/<id>/`
- Static files: Whitenoise serves them — `collectstatic` runs on every Railway deploy
