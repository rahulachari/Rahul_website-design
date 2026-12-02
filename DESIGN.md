# Andreas Kruszakin

## Overview

**Product:** Andreas Kruszakin
**URL:** https://andreas.vision/
**Surface type:** blog
**Audience:** General readers
**Brand character:** Content-first editorial layout with a rich, diverse color palette and a complementary two-font typographic system.

### Design Principles

- Readability above all — optimise for sustained reading, not scanning.
- Content is the interface — typography and whitespace do the heavy lifting.
- Minimal chrome — navigation and UI should fade behind the content.

## Colors

| Token | Value | Role |
|-------|-------|------|
| color-5 | `#F8F8F8` | Background |
| color-6 | `#FFFFFF` | Background |
| color-1 | `#000000` | Text Primary |
| color-2 | `#646464` | Text Primary |
| color-3 | `#9B9B9B` | Text Secondary |
| color-4 | `#44CC88` | Accent |

## Typography

**Font stack:** TRJN DaVinci, Geist Variable

| Level | Size | Usage |
|-------|------|-------|
| text-xs | 3px | Captions, metadata |
| text-sm | 4px | Labels, secondary text |
| text-base | 5px | Body text (default) |
| text-lg | 10px | Subheadings, emphasis |
| text-xl | 12px | Section headings |
| text-2xl | 14px | Section headings |
| text-3xl | 16px | Section headings |
| text-4xl | 20px | Section headings |
| text-9 | 24px | General use |
| text-10 | 32px | General use |
| text-11 | 132px | General use |

**Weight scale:** 400 · 500 · 600 · 700
**Line heights:** 147.84px · 38.4px · 29px · 21px · 18.2px · 16.8px · 16.5px · 4.76px · 14px · 3.57px · 16.2px · 20px · 14.85px · 5.88px · 4.284px · 5.6px · 26.4px · 12.1px · 5.04px · 4.48px · 15.6px · 3.808px · 6.468px · 12px · 6.16px · 17.55px · 4.704px · 5.292px · 4.046px · 5.236px · 13.5px · 4.998px · 36.8px

## Spacing

**Base unit:** 4px

`space-1: 1px` · `space-2: 2px` · `space-3: 3px` · `space-4: 4px` · `space-5: 5px` · `space-6: 6px` · `space-7: 8px` · `space-8: 9px` · `space-9: 10px` · `space-10: 12px` · `space-11: 14px` · `space-12: 15px` · `space-13: 16px` · `space-14: 18px` · `space-15: 20px` · `space-16: 22px` · `space-17: 24px` · `space-18: 28px` · `space-19: 48px` · `space-20: 51px` · `space-21: 69px` · `space-22: 120px` · `space-23: 136px` · `space-24: 268px` · `space-25: 742px`

## Shapes

**Border radius:** `radius-sm: 8px` · `radius-md: 10px` · `radius-lg: 12px 0px 0px` · `radius-xl: 14px` · `radius-full: 16px` · `radius-6: 28px` · `radius-7: 40px` · `radius-full: 50%` · `radius-9: 999px` · `radius-full: 9999px`

## Elevation

- **shadow-sm:** `rgba(0, 0, 0, 0.03) 0px 0px 0px 1px`
- **shadow-md:** `color(srgb 1 1 1 / 0.06) 1px -1.2px 2.3px 0px inset`

## Motion

- **duration-fast:** `all`
- **duration-fast:** `none`
- **duration-fast:** `transform 0.1s ease-out`
- **duration-fast:** `background-color 0.1s ease-out, color 0.1s ease-out`
- **duration-fast:** `box-shadow 0.1s ease-out`
- **duration-fast:** `opacity 0.1s ease-out`
- **duration-base:** `opacity 0.26s cubic-bezier(0.2, 0.715, 0.205, 0.99)`
- **duration-slow:** `translate 0.32s cubic-bezier(0.22, 1, 0.36, 1)`
- **duration-slow:** `0.5s steps(1) 0.12s both word-text, 0.25s cubic-bezier(0.22, 1, 0.36, 1) 0.395s both word-drift`
- **duration-slow:** `0.5s steps(1) 0.19s both word-text, 0.25s cubic-bezier(0.22, 1, 0.36, 1) 0.465s both word-drift`
- **duration-slow:** `0.5s steps(1) 0.26s both word-text, 0.25s cubic-bezier(0.22, 1, 0.36, 1) 0.535s both word-drift`
- **duration-slow:** `0.5s steps(1) 0.33s both word-text, 0.25s cubic-bezier(0.22, 1, 0.36, 1) 0.605s both word-drift`
- **duration-slow:** `0.5s steps(1) 0.4s both word-text, 0.25s cubic-bezier(0.22, 1, 0.36, 1) 0.675s both word-drift`
- **duration-slow:** `--arrow-active 0.6s cubic-bezier(0.77, 0, 0.175, 1)`
- **duration-slow:** `scale 0.6s cubic-bezier(0.77, 0, 0.175, 1)`
- **duration-slow:** `1.5s cubic-bezier(0.16, 1, 0.3, 1) both flow-in`
- **duration-slow:** `1.9s cubic-bezier(0.16, 1, 0.3, 1) 0.12s both flow-in`
- **duration-slow:** `2.1s cubic-bezier(0.16, 1, 0.3, 1) 0.06s both flow-in`

## Components

- **Buttons:** 12 detected
- **Links:** 43 detected
- **Inputs:** 1 detected
- **Navigation:** 3 elements
- **Lists:** 11 detected
- **Forms:** 1 detected
- **Images:** 92 detected

## Do's and Don'ts

### Do

- Reference tokens by name, not raw values — agents and developers should use `color.text.primary`, not `#171717`.
- Define all interactive states: default, hover, focus-visible, active, disabled.
- Use the spacing scale for all padding, margin, and gap values.
- Write content in sentence case. Reserve ALL CAPS for acronyms only.
- Test every component at the smallest and largest breakpoint before shipping.

### Don't

- Do not introduce colors outside the extracted palette.
- Do not use arbitrary spacing values — stick to the scale.
- Do not mix border-radius values. Pin to the detected set (8px, 10px, 12px 0px 0px, 14px, 16px, 28px, 40px, 50%, 999px, 9999px).
- Do not use full-uppercase text for body or paragraph content.
- Do not nest interactive elements (e.g. buttons inside links).
- Do not ship components without defining hover, focus-visible, and disabled states.

## Writing Tone

Informative, engaging, conversational. First person plural when appropriate.

## Authoring Workflow

When creating or updating a component guideline for this system, follow this sequence:

1. **State the intent** — one sentence on what the component does and why it exists.
2. **Map tokens** — list every color, spacing, typography, and radius token the component uses. No raw values.
3. **Define anatomy** — break the component into named parts (container, label, icon, etc.) with their token assignments.
4. **Specify states** — document every state: default, hover, focus-visible, active, disabled, loading, error, empty.
5. **Describe interactions** — keyboard, pointer, and touch behavior, including edge cases (long content, overflow, truncation).
6. **Add accessibility criteria** — write testable pass/fail checks (e.g. "focus ring must be visible at 3:1 contrast").
7. **List anti-patterns** — concrete examples of misuse with a brief explanation of why each is wrong.
8. **Close with a QA checklist** — a mechanical list of verifiable items (see Definition of Done below).

## Required Output Structure

Every component guideline produced from this system must contain these sections, in order:

1. Overview — purpose, when to use, when not to use.
2. Tokens and foundations — all referenced tokens from the tables above.
3. Anatomy and variants — named parts, variant matrix, responsive behavior.
4. States and interactions — full state table, keyboard/pointer/touch behavior.
5. Accessibility — ARIA attributes, contrast requirements, focus management, screen reader behavior.
6. Content guidelines — copy length, tone, capitalisation, placeholder text rules.
7. Anti-patterns — explicit examples of what not to build, with reasoning.

## Component Requirements

Every component built against this system must:

- Reference only tokens defined in the tables above — no hardcoded hex, px, or font values.
- Define all interactive states: default, hover, focus-visible, active, disabled, loading, error.
- Specify responsive behavior at the smallest and largest supported breakpoint.
- Handle edge cases: empty state, overflow / truncation, maximum content length.
- Include keyboard navigation (Tab, Enter, Escape, Arrow keys where applicable).
- Document ARIA roles, labels, and live-region behavior where relevant.
- Include known page component density: - **Buttons:** 12 detected
- **Links:** 43 detected
- **Inputs:** 1 detected
- **Navigation:** 3 elements
- **Lists:** 11 detected
- **Forms:** 1 detected
- **Images:** 92 detected

## Definition of Done

A component is not complete until every item below is checked:

- Renders correctly in its default state (smoke test).
- All states documented and visually verified (hover, focus, disabled, loading, error, empty).
- All visual values use design tokens — zero hardcoded values.
- Keyboard navigation works without a pointer.
- No critical accessibility violations (contrast, ARIA, focus order).
- Tested at smallest and largest breakpoint.
- Anti-patterns section lists at least one concrete misuse example.
- Documentation covers purpose, usage, props/API, and limitations.
