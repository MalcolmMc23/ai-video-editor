# SaaS UI Design Rules (Strict)

## 1. Color Roles (Non-Negotiable)

### Neutral (default UI)

- **Background:** `#F2F2F2`
- **Borders / dividers / disabled UI:** `#CBCBCB`

Neutrals should make up 80–90% of all visible UI.

### Primary Accent

- **Accent color:** `#174D38` (green)

Use only for:

- Primary buttons
- Active states (tabs, nav items)
- Focus rings
- Success indicators

❌ Do NOT use for large background surfaces
❌ Do NOT use more than one accent color in a component

### Destructive / Error

- **Error color:** `#4D1717` (red)

Use only for:

- Errors
- Destructive actions
- Warnings
- Irreversible confirmations

❌ Never use decoratively
❌ Never use as a brand or accent color

## 2. Color Usage Rules

- UI must remain usable in grayscale
- Accent color should never exceed 12% of a screen
- Red should never exceed 2% of a screen
- If color is removed, hierarchy must still be clear via spacing and typography

## 3. Accessibility (Required)

- Text contrast must meet WCAG AA minimum
- Buttons must pass contrast in:
  - default
  - hover
  - disabled
- Never rely on color alone to communicate state

## 4. Component Rules

### Buttons:

- Primary: green
- Secondary: neutral outline
- Destructive: red (explicitly labeled)

### Inputs:

- Default border: neutral
- Focus: green
- Error: red + message

### Large surfaces (cards, panels):

- Neutral only
- No accent backgrounds

## 5. Modern SaaS Principles

- Clarity > personality
- Color supports hierarchy, never replaces it
- Minimal color = faster comprehension
- If unsure, default to neutral

## 6. Enforcement Check

Before shipping UI:

- Does it work in grayscale?
- Is red only used for danger?
- Is there only one accent color?
- Does the screen look mostly neutral?

If any answer is no, revise.
