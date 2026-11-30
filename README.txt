==================================================
EVENT SEEKER - UI/UX DESIGN PACKAGE
==================================================

This folder contains the complete UI/UX design assets and components for Event Seeker:

1. design_preview.html
   - Standalone browser-ready preview of the full UI/UX experience.
   - Double-click to open and view the design directly in any browser (Chrome, Edge, Safari, Firefox) without running any server.

2. components/
   - React / Tailwind UI components:
     * HeroGlobe.tsx (Interactive Three.js 3D holographic orb animation)
     * EventCard.tsx (Card component with category pill, live seats badge, and hover interactions)
     * HomeEventsExplorer.tsx (Search and category filter layout)
     * EventDetailView.tsx (Detailed event page with sticky action bar)
     * ConfirmationView.tsx (Notched physical ticket design with SVG checkmark animation & calendar .ics download)
     * MyEventsView.tsx (Tabbed view for Upcoming & Past registered events)
     * Admin components (Event form, registration attendee tables, CSV export)

3. app/
   - Application styling and layouts:
     * globals.css (Custom glassmorphism classes, ticket notches, radial gradients, mesh glow)
     * layout.tsx & page.tsx (Header, footer, search, and container grids)

4. public/
   - Fallback photography, brand assets, category imagery.

5. tailwind.config.ts
   - Design system tokens: color palettes, typography, box-shadows, animations, and border-radius settings.
