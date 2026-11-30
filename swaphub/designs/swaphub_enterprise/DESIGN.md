---
name: SwapHub Enterprise
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#464555'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006c4a'
  on-secondary: '#ffffff'
  secondary-container: '#82f5c1'
  on-secondary-container: '#00714e'
  tertiary: '#7e3000'
  on-tertiary: '#ffffff'
  tertiary-container: '#a44100'
  on-tertiary-container: '#ffd2be'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#85f8c4'
  secondary-fixed-dim: '#68dba9'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#005137'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb695'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#7b2f00'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system establishes a clean, trustworthy, enterprise-light aesthetic for SwapHub, a two-site peer-to-peer agentic swap network. The interface is built for operational clarity, high-stakes decision-making, and effortless cross-site navigation between the Request and Offer environments.

- **Brand Personality:** Reliable, transparent, and precise. Every surface and interaction is engineered to communicate institutional trust and deterministic agentic execution.
- **Target Audience:** Enterprise operators, liquidity coordinators, and technical users managing peer-to-peer swaps across distributed sites.
- **Emotional Response:** Calm confidence and clarity. Users should feel informed before authorizing cross-site consent or irreversible actions.
- **Design Style:** **Corporate / Modern** with **Minimalist** discipline—crisp white cards on a light slate canvas, subtle hairline borders, clear typographic hierarchy, and restrained semantic color coding.

## Colors

The palette uses a light-mode enterprise foundation with distinct primary accents to orient users between the two SwapHub sites:

- **SwapHub Request Primary (`#4f46e5`):** Deep indigo used for primary actions, active navigation states, and focus rings on the Request site.
- **SwapHub Offer Primary (`#059669`):** Crisp emerald used for primary actions, active navigation states, and focus rings on the Offer site.
- **Canvas & Surfaces:** Light slate page background (`#f8fafc`) paired with pure white cards (`#ffffff`) and subtle slate borders (`#e2e8f0`) to establish clean separation without heavy visual weight.
- **Semantic States:**
  - **Cross-Site Consent:** Pale yellow surface (`#fefce8`) with a warm yellow border (`#fef08a`) to clearly flag cross-site authorization requests.
  - **Irreversible Actions:** Red-tinted surface (`#fef2f2`) with a soft red border (`#fecaca`) and high-contrast crimson text/actions (`#dc2626`) for destructive or final confirmation dialogs.
  - **Trust & Verification:** Subtle muted slate or soft emerald-tinted badges to signal verified agentic states and completed attestations.

## Typography

The design system uses **Inter** (with `system-ui, -apple-system, sans-serif` fallbacks) across all headlines, body copy, and UI labels to maximize legibility in data-dense enterprise workflows.

- **Hierarchy:** Headlines use tight negative letter-spacing and semibold/bold weights to anchor page headers and modal titles. Body text defaults to `14px` (`body-md`) for compact, scannable tables and swap details, while `16px` (`body-lg`) is reserved for primary reading flows.
- **Labels & Badges:** `label-md` and `label-sm` use medium-to-semibold weights with slight positive tracking for status pills, trust badges, and form field labels.
- **Responsive Scaling:** `headline-lg` scales down to `headline-lg-mobile` (`26px`) on narrow viewports to prevent awkward wrapping.

## Layout & Spacing

The layout uses a **12-column fluid grid** constrained to a comfortable enterprise reading width (`1280px` max-width) centered on the `#f8fafc` canvas.

- **Grid & Rhythm:** Columns are separated by `1rem` (`16px`) gutters with `1.5rem` (`24px`) outer page margins on desktop. Content cards align to 4, 6, 8, or 12 columns depending on workflow density.
- **Component Spacing:** Internal card padding uses `space-lg` (`1.5rem`), form field groups use `space-md` (`1rem`), and tight inline clusters (such as icon-label pairs or badge rows) use `space-xs` (`0.25rem`) to `space-sm` (`0.5rem`).
- **Responsive Adaptation:**
  - **Mobile (`< 640px`):** Collapses to a single-column stack with `1rem` outer margins.
  - **Tablet (`640px – 1024px`):** Uses an 8-column grid with `1.25rem` outer margins.
  - **Desktop (`> 1024px`):** Full 12-column grid with `1.5rem` outer margins.

## Elevation & Depth

Visual hierarchy relies on **low-contrast outlines** rather than heavy drop shadows, keeping the interface crisp and flat:

- **Surface Separation:** White cards (`#ffffff`) sit directly on the light slate background (`#f8fafc`), defined by `1px solid #e2e8f0` hairline borders.
- **Interactive & Overlay Depth:** Modals, dropdowns, and irreversible action dialogs use a subtle, diffused ambient shadow (`0 4px 12px rgba(15, 23, 42, 0.06)`) paired with a `1px` border to lift them cleanly above the page without harsh contrast.

## Shapes

The design system uses a **Rounded** (`8px`–`12px`) shape language that feels modern, approachable, and structured:

- **Standard Controls (`0.5rem` / `8px`):** Buttons, input fields, and compact containers use `8px` border radius.
- **Cards & Dialogs (`0.75rem` / `12px`):** Primary content cards, cross-site consent banners, and modal dialogs use `12px` border radius for a polished enterprise SaaS feel.
- **Badges & Pills:** Trust badges and status chips use full pill rounding (`9999px`) to distinguish them from rectangular action buttons.

## Components

- **Buttons:**
  - *Primary:* Solid fill using the active site's primary color (`#4f46e5` on Request, `#059669` on Offer) with white text, `8px` radius, and `10px 16px` padding.
  - *Secondary:* White background (`#ffffff`), `1px solid #e2e8f0` border, slate-700 text, and subtle `#f8fafc` hover state.
  - *Destructive:* Solid `#dc2626` fill with white text, reserved for irreversible action confirmations.
- **Cards:** White (`#ffffff`) background, `1px solid #e2e8f0` border, `12px` radius, and `24px` (`space-lg`) internal padding.
  - *Cross-Site Consent Card:* `#fefce8` background with `1px solid #fef08a` border and clear provenance details.
  - *Irreversible Action Dialog:* `#fef2f2` header/accent or container tint with `1px solid #fecaca` border and `#dc2626` warning iconography.
- **Trust Badges & Chips:** Pill-shaped (`9999px` radius), `label-sm` typography, subtle slate or tinted backgrounds with `1px` matching borders to indicate verified peer identity or agentic attestation.
- **Input Fields:** `8px` radius, `#ffffff` background, `1px solid #e2e8f0` border, `14px` text, and a `2px` focus ring tinted with the active site's primary color.
- **Checkboxes & Radio Buttons:** `16px`–`18px` controls with `4px` radius (checkboxes) or full circle (radios), `#e2e8f0` resting border, and site-primary fill when selected.
- **Lists:** Clean vertical rows separated by `1px solid #e2e8f0` dividers with `12px 16px` row padding and subtle `#f8fafc` hover states for interactive items.