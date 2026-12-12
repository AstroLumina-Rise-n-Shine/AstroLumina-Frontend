# Redesign Frontend AstroLumina — „Celestial Luxury” Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the AstroLumina Frontend into a visually stunning, premium celestial-themed experience ("Celestial Luxury") across all pages and booking flows, maintaining 100% functionality, accessibility, zero lint errors, and zero build warnings.

**Architecture:** Tailwind CSS v4 design token layer with deep cosmic colors (`#080816` background, `#0d0d26` card surfaces, gold/starlight accents), Playfair Display headings + Inter body, Astronomicon custom fonts, dark-mode native components with quiet glassmorphism, glowing borders, subtle CSS keyframe particle starfields, and polished micro-interactions.

**Tech Stack:** React 18, Vite 8, Tailwind CSS v4, Lucide React icons, Astronomicon font, Playfair Display & Inter, Sentry React, Playwright.

**Spec:** Celestial Luxury design direction agreed in session (Dec 12, 2026) using `design-taste-frontend`, `hallmark`, and `impeccable` guidelines.

## Global Constraints
- Target branch: `design/frontend-redesign` (separate feature branch based on `main`).
- Gitignore `.impeccable/` and `.opencode/` changes saved and committed as Task 1.
- Zero npm warnings (`npm run build` & `npm run lint` pass cleanly).
- Fully responsive (mobile 320px to desktop 4k).
- Maintain all existing Romanian copy, form validations (Zod/React Hook Form), Revolut checkout, Cal.com embeds, and API routing.

## Review Focus
- **Typography & Font Swap**: Astronomicon symbols and Playfair Display rendering gracefully without layout shift or missing fallback glyphs.
- **Form Controls contrast**: Inputs, selects, and pickers readable against ultra-dark cosmic backgrounds (`#080816` & `#131233`).
- **Interactive States**: Buttons, cards, and links must have distinct `:hover`, `:focus-visible`, and `:active` styling with golden glow or border intensity.
- **Mobile Navigation**: Navbar menu, mobile drawer, and footer remain clean, accessible, and tap-friendly on small screens (<640px).
- **Booking Flow Integrity**: Synastry, Natal, Predictive, and Constellation multi-step booking forms maintain step progression, state, and payment trigger.

---

### Task 1: Setup Branch, Gitignore & Design Tokens

**Files:**
- Modify: `.gitignore`
- Modify: `src/styles/starry-theme.css`
- Modify: `src/styles/astronomy-fonts.css`
- Create: `docs/plans/2026-12-12-celestial-luxury-redesign.md` (this plan, committed)

- [ ] **Step 1: Create feature branch `design/frontend-redesign` from `main`**
- [ ] **Step 2: Commit `.gitignore` update for `.impeccable/` and `.opencode/`**
- [ ] **Step 3: Refine Tailwind CSS v4 theme design tokens in `starry-theme.css`** (Cosmic dark palette: `#070614` canvas, `#0f0e26` card, gold gradient `#d4af37`–`#f3e5ab`, starlight cyan `#8be9fd`, glow utility classes, luxury glassmorphism cards).
- [ ] **Step 4: Verify lint & build pass**

---

### Task 2: Core Components & Layout (Navbar, Footer, Route Fallback)

**Files:**
- Modify: `src/components/navbar/Navbar.tsx`, `src/components/navbar/DesktopNavbar.tsx`, `src/components/navbar/MobileNavbar.tsx`, `src/components/navbar/NavbarCommon.tsx`, `src/components/navbar/navbarStyles.ts`
- Modify: `src/components/RouteFallback.tsx`, `src/components/animations/LoadingAnimation.tsx`, `src/components/animations/ParticleLoadingAnimation.tsx`
- Modify: `src/components/ui/button.tsx`, `src/components/ui/card.tsx`, `src/components/ui/input.tsx`, `src/components/ui/DateInput.tsx`, `src/components/ui/TimeInput.tsx`
- Footer: no standalone Footer component exists; footer markup lives in `src/App.tsx` (layout) — adjust there in Task 3.

- [ ] **Step 1: Redesign Navbar** with glassmorphism, golden branding accent, active state indicator, sleek mobile drawer.
- [ ] **Step 2: Create `src/components/Footer.tsx`** (site has no footer today) with celestial divider, constellation details, quick links, copyright; wire it into the layout in `src/App.tsx`.
- [ ] **Step 3: Redesign RouteFallback / Loader** with a glowing rotating astrolabe or starry loader.
- [ ] **Step 4: Verify build & lint**

---

### Task 3: Landing Page (Home Page / Main Entrance)

**Files:**
- Modify: `src/App.tsx` (681 lines — this is the home/landing page, rendered at route `/`)
- Create: `src/components/animations/StarfieldBackground.tsx`
- Modify: `src/components/Footer.tsx` (created in Task 2, integrated here in the layout)

- [ ] **Step 1: Build Starfield Background component** (lightweight pure CSS canvas/SVG ambient floating stars).
- [ ] **Step 2: Redesign Hero Section** — High impact headline, gold badge, glowing CTA buttons, luxury editorial layout.
- [ ] **Step 3: Redesign Features / Services Grid** — Celestial luxury cards with subtle hover lift and gold border illumination.
- [ ] **Step 4: Redesign Testimonials / Trust / About Teaser** — Refined blockquotes and statistics.
- [ ] **Step 5: Verify build & lint**

---

### Task 4: Public Content Pages (Services, Events, Products, About, Contact)

**Files:**
- Modify: `src/pages/Services.tsx`
- Modify: `src/pages/Events.tsx`
- Modify: `src/pages/Products.tsx`
- Modify: `src/pages/AboutMe.tsx`
- Modify: `src/pages/Contact.tsx`

- [ ] **Step 1: Redesign Services page** (Natal, Synastry, Predictive chart cards with rich details & price badges).
- [ ] **Step 2: Redesign Events page** (Constellation events, seat counter, location card).
- [ ] **Step 3: Redesign Products page** (Digital guides "Soarele - Strălucirea Ta", "Ghidul lui Saturn în Berbec").
- [ ] **Step 4: Redesign AboutMe & Contact pages** (Personal story, profile image frame, contact form with sleek inputs).
- [ ] **Step 5: Verify build & lint**

---

### Task 5: Interactive Calculators (Moon Phase & Astral Calculator)

**Files:**
- Modify: `src/pages/services/MoonPhaseCalculator.tsx` (wrapper) + `src/pages/services/moon-phase-calculator/LunarDataForm.tsx`, `LunarResultsDisplay.tsx`, `MoonPhaseCalculatorPage.tsx`
- Modify: `src/pages/services/AstralCalculator.tsx` (wrapper) + `src/pages/services/astral-calculator/BirthDataForm.tsx`, `ResultsDisplay.tsx`, `AstralCalculatorPage.tsx`

- [ ] **Step 1: Redesign Moon Phase Calculator** (Lunar display visualization, dark input form, styled result cards).
- [ ] **Step 2: Redesign Astral Calculator** (Zodiac symbol display with `Astronomicon` font, chart breakdown UI).
- [ ] **Step 3: Verify build & lint**

---

### Task 6: Booking & Checkout Multi-Step Flows

**Files:**
- Modify: `src/pages/bookings/natal-n-karmic-chart/*`
- Modify: `src/pages/bookings/synastry-chart/*`
- Modify: `src/pages/bookings/predictive-chart/*`
- Modify: `src/pages/events/constellation-event/*`

- [ ] **Step 1: Redesign Stepper Header** (Progress indicators with glowing active steps).
- [ ] **Step 2: Redesign Form controls** (Datepickers, time pickers, birth city selectors, custom textareas).
- [ ] **Step 3: Redesign Summary & Payment Step** (Revolut iframe container, confirmation screens).
- [ ] **Step 4: Verify build & lint**

---

### Task 7: Final Polish, Impeccable Audit & Visual Verification

**Files:**
- All touched components

- [ ] **Step 1: Run Impeccable design audit / check on key routes**
- [ ] **Step 2: Run `npm run lint` and `npm run build`** (Confirm 0 errors, 0 warnings).
- [ ] **Step 3: Commit and push `design/frontend-redesign` branch, create Draft PR for review**.
