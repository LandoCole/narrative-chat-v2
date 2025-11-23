# UI Specifications

## Overview

This document defines all frontend components, interactions, layouts, and user experience specifications for the Narrative Data Scientist platform. The UI follows a minimal black/white/gray design with clean proportions.

---

## Design System

### Color Palette (Black/White/Gray Only)

```css
--color-black: #000000;
--color-white: #ffffff;
--color-gray-100: #f3f4f6;
--color-gray-200: #e5e7eb;
--color-gray-300: #d1d5db;
--color-gray-400: #9ca3af;
--color-gray-500: #6b7280;
--color-gray-600: #4b5563;
--color-gray-700: #374151;
--color-gray-800: #1f2937;
--color-gray-900: #111827;
```

### Typography

**Font**: Inter, system fonts
**Sizes**: 12px (xs), 14px (sm), 16px (base), 18px (lg), 20px (xl), 24px (2xl)
**Weights**: 400 (normal), 500 (medium), 600 (semibold), 700 (bold)

### Spacing

Based on 4px scale: 4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px, 64px

---

## Core Components

### 1. SpoolWindow
- Container for all threads
- Vertical scroll
- 16px gap between threads
- Padding: 24px

### 2. Thread (Minimized)
- Background: gray-100
- Border: 1px gray-200
- Border-radius: 12px
- Padding: 16px
- Shows: title, summary, chart thumbnail
- Click to expand

### 3. Thread (Expanded)
- Background: white
- Border: 2px black
- Border-radius: 12px
- Padding: 24px
- Shows: all messages, full chart
- Click outside to minimize

### 4. MessageBubble
- Avatar: 32px circle
- User: black background
- AI: gray-200 background
- Gap: 12px between avatar and content

### 5. ChartCard
- Border: 1px gray-200
- Border-radius: 12px
- Min-height: 400px
- Actions: Edit, Remix, Export, Delete
- Code toggle at bottom

### 6. EditDrawer
- Width: 360px
- Fixed right side
- Slide-in animation
- Groups: Text & Labels, Styling, Display Options
- Live preview updates

### 7. EditControl Types
- **Text**: input field
- **Color**: color picker + hex input
- **Number**: range slider + number input
- **Select**: dropdown
- **Toggle**: switch button

### 8. InputField
- Fixed bottom
- Height: 120px
- Multi-line textarea
- Add Data button (left)
- Send button (right)
- Badges below textarea

### 9. BadgeSelector
- Dropdown menus for:
  - Chart Type (10 options)
  - Theme (5 options)
  - Options (Summary, Footnote)
- Selected badges show as removable chips

### 10. Badge
- Pill shape
- Gray-200 background
- 8px padding horizontal
- X button when removable
- 8px gap between badges

---

## Interactions

### Thread Management
- **Expand**: Click minimized thread
- **Minimize**: Click outside or minimize button
- **Active**: Only one thread expanded at a time
- **Scroll**: Auto-scroll to active thread

### Chart Editing
- **Open**: Click Edit button
- **Update**: Changes apply live
- **Save**: Commit changes
- **Cancel**: Revert to original
- **Close**: Click X or outside drawer

### Input
- **Type**: Multi-line textarea
- **Send**: Click button or Ctrl+Enter
- **Badges**: Click to add, X to remove
- **Loading**: Disable input while processing

### File Upload
- **Trigger**: Click Add Data button
- **Accept**: CSV, XLSX, JSON
- **Max Size**: 100MB
- **Feedback**: Progress indicator

---

## Responsive Design

### Desktop (>1200px)
- Max content width: 1200px
- Edit drawer: 360px
- Full features

### Tablet (768px - 1200px)
- Fluid width with padding
- Edit drawer: 320px
- Stacked layout

### Mobile (<768px)
- Full width
- Edit drawer: full screen overlay
- Simplified controls

---

## Accessibility

- **Keyboard Navigation**: Tab through all interactive elements
- **Screen Readers**: ARIA labels on all controls
- **Focus States**: Visible focus indicators
- **Color Contrast**: WCAG AA compliant
- **Alt Text**: All icons have labels

---

## Loading States

- **Chart Generation**: Spinner in chart card
- **Edit Controls**: Skeleton in drawer
- **File Upload**: Progress bar
- **Input**: Disabled state with spinner

---

## Error States

- **Validation Error**: Red border + message below field
- **Execution Error**: Error card with suggestions
- **Network Error**: Toast notification
- **Empty State**: Helpful message + CTA

---

## Animations

- **Thread Expand**: 300ms ease
- **Edit Drawer Slide**: 300ms ease
- **Badge Add/Remove**: 200ms ease
- **Chart Update**: Smooth transition

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial UI specifications
- All core components defined
- Interaction patterns specified
- Responsive design guidelines
