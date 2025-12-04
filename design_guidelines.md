# Design Guidelines: CRM Gestionale per Agenzie Immobiliari

## Design Approach: Design System + Modern Dashboard Patterns

**Selected Approach:** Design system approach with inspiration from enterprise productivity tools (Linear, Notion) and established CRM patterns (HubSpot, Salesforce).

**Justification:** This is a data-intensive business application requiring:
- High information density with clear hierarchy
- Consistent, learnable patterns for daily use
- Focus on efficiency and productivity over visual novelty
- Professional credibility for business context

**Core Principle:** Clean, spacious layouts that prioritize data readability and quick task completion. Every element serves a functional purpose.

---

## Typography System

**Font Stack:**
- Primary: Inter (via Google Fonts CDN) - excellent for data-heavy interfaces
- Monospace: 'Fira Code' for numeric data and metrics

**Hierarchy:**
- Page Headers: text-3xl (30px), font-semibold
- Section Headers: text-xl (20px), font-semibold  
- Card Titles: text-lg (18px), font-medium
- Body Text: text-base (16px), font-normal
- Metrics/Numbers: text-2xl (24px), font-bold, monospace
- Table Headers: text-sm (14px), font-semibold, uppercase, letter-spacing
- Supporting Text: text-sm (14px), font-normal
- Labels: text-xs (12px), font-medium, uppercase

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8** for consistency
- Component padding: p-4, p-6
- Section spacing: space-y-6, space-y-8  
- Card gaps: gap-4, gap-6
- Margins: m-2, m-4, m-6, m-8

**Grid Structure:**
- Dashboard: 12-column grid for flexible metric cards
- Tables: Full-width with fixed-width action columns
- Forms: 2-column layout on desktop (grid-cols-2), single column mobile
- Sidebar: Fixed 240px width (w-60) for navigation

**Container Strategy:**
- Main content: max-w-7xl with px-6 py-8
- Cards: Consistent p-6 padding
- Modals: max-w-2xl for forms, max-w-4xl for data views

---

## Component Library

### Navigation & Structure

**Sidebar Navigation:**
- Fixed left sidebar with logo at top
- 4 primary sections: Dashboard, Clienti/Aziende, Agenda, Preventivi, Vendite
- Active state: subtle background highlight with left border accent
- Icons from Heroicons (via CDN)
- Collapsible on mobile

**Top Bar:**
- User profile dropdown (right)
- Role indicator badge (Venditore/Manager)
- Quick actions (+ Nuovo Cliente, + Appuntamento)
- Search bar (if Manager view)

### Dashboard Components

**Metric Cards:**
- Grid layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Each card: Title, large numeric value, progress indicator, trend arrow
- Structure: Icon + Label + Value + Subtitle (vs. target)
- Examples: "Appuntamenti Settimanali: 12/15", "Vendite Mensili: €45.000/€60.000"

**Progress Visualization:**
- Horizontal progress bars for target tracking
- Percentage display aligned right
- Visual indicator: behind target (warning), on track (success), exceeded (celebration)

**Activity Timeline:**
- Vertical timeline showing recent activities
- Each entry: timestamp, activity type icon, client name, action performed
- Clickable to navigate to full details

### Data Tables

**Client Database Table:**
- Sortable columns: Nome Azienda, Referente, Telefono, Email, Ultima Attività
- Row actions: View details, Edit, Quick contact (phone/email icons)
- Pagination at bottom (rows per page: 10, 25, 50)
- Search/filter bar above table
- Sticky header on scroll

**Table Design:**
- Alternating row backgrounds for readability  
- Generous row height (h-12) for touchscreen compatibility
- Right-aligned numeric columns
- Left-aligned text columns

### Forms & Inputs

**Form Layout:**
- Two-column grid on desktop for compact data entry
- Full-width for text areas and complex fields
- Clear labels above inputs
- Required field indicator (asterisk)
- Inline validation messages below fields

**Input Components:**
- Text inputs: border, rounded corners, focus state with outline
- Dropdowns: Custom select with chevron icon
- Date pickers: Calendar modal for appointment scheduling
- Phone/Email: Input with validation and formatting
- File upload: Drag-drop zone for PDF preventivi

### Calendar View (Agenda)

**Weekly Calendar:**
- Google Calendar-inspired grid layout
- 7-day week view as default
- Time slots from 8:00 to 20:00
- Appointment blocks: Client name, time, location
- Click to view/edit appointment details
- Color-coded by appointment type
- Month/Day view toggles

### Cards & Modals

**Client Detail Cards:**
- Full client information at top
- Tabbed sections below: Storico Attività, Preventivi, Documenti
- Quick action buttons: Chiama, Email, Nuovo Appuntamento
- Activity feed showing chronological history

**Modal Dialogs:**
- Overlay with backdrop blur
- Close button (X) top right
- Primary action button (bottom right)
- Secondary action (Cancel/Annulla) bottom left
- Form modals: max-w-2xl for comfortable data entry

### Buttons & CTAs

**Primary Actions:**
- Solid background, medium padding (px-6 py-3)
- Rounded corners (rounded-md)
- Font weight: font-semibold
- Clear hover/active states (built into Button component)

**Secondary Actions:**
- Outlined style or subtle background
- Same sizing as primary

**Icon Buttons:**
- Minimal style for table actions
- Tooltip on hover showing action name

### Status Indicators

**Badges:**
- Pill-shaped (rounded-full)
- Small text (text-xs), padding (px-3 py-1)
- States: Nuovo Lead, In Trattativa, Preventivo Inviato, Venduto, Perso
- Manager view: additional badges for venditore assignment

**Progress Bars:**
- Rounded edges (rounded-full)
- Height: h-2 or h-3
- Smooth width transitions

### Data Visualization

**Charts (Dashboard):**
- Line charts for trend over time (target vs actual)
- Bar charts for categorical comparisons
- Simple, clean design prioritizing data clarity
- Legend positioned top-right
- Tooltips on hover for precise values

---

## Images

**No hero images required** - This is an application dashboard, not a marketing site.

**Icons only:**
- Use Heroicons throughout (outline style for navigation, solid for emphasis)
- Activity type icons in timelines
- Status icons in tables
- Profile avatars (initials if no photo uploaded)

---

## Mobile Responsiveness

- Sidebar collapses to hamburger menu
- Tables stack to cards on mobile
- Calendar switches to day view
- Forms go single column
- Dashboard metrics stack vertically
- Maintain all functionality, optimize for touch targets (min 44px height)

---

## Accessibility

- ARIA labels for all interactive elements
- Keyboard navigation throughout
- Focus indicators on all inputs
- Sufficient contrast for all text
- Screen reader announcements for dynamic updates (new appointments added)
- Form validation accessible to assistive technology