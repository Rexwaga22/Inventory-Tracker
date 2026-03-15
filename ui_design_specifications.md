# UX/UI Design Specifications
**Project:** Inventory Tracker Application
**Target Audience:** Retail store owners, warehouse operators, and e-commerce sellers.

---

## 1. Design System & Aesthetics
The application must present a clean, modern, and highly usable interface optimizing for quick data ingestion and minimal clicks.

### 1.1 Color Palette
- **Primary:** Indigo (#4F46E5) - *Used for primary actions and active navigation.*
- **Background:** Light Gray (#F9FAFB) - *Main app background.*
- **Surface:** White (#FFFFFF) - *For cards, modals, and tables.*
- **Text:** 
  - Primary: Gray 900 (#111827)
  - Secondary: Gray 500 (#6B7280)
- **Status Indicators (Mandated by PRD):**
  - **Healthy:** Green background (#D1FAE5) / Dark green text (#065F46)
  - **Low Stock:** Orange background (#FEF3C7) / Dark orange text (#92400E)
  - **Out of Stock:** Red background (#FEE2E2) / Dark red text (#991B1B)

### 1.2 Typography
- **Font Family:** 'Inter', sans-serif (or default Tailwind sans).
- **Hierarchy:**
  - H1: 24px, Bold (Page Titles)
  - H2: 18px, Semi-bold (Card Titles)
  - Body: 14px, Regular (Table text, general content)
  - Small: 12px, Medium (Badges, hints)

### 1.3 Spacing & Layout
- **Container Max-width:** 1280px (for responsive scaling)
- **Grid System:** Standard 12-column grid.
- **Padding/Margin:** Base unit of 4px (Tailwind standard). e.g., `p-4` (16px), `p-6` (24px).

---

## 2. Component Layouts

### 2.1 Navigation (Sidebar)
- **Placement:** Left side, fixed. Collapsible on mobile.
- **Items:** Dashboard, Inventory List, Activity Log, Settings.
- **Style:** Dark or Light surface with active item highlighted in Primary color.

### 2.2 Data Table
- **Header:** Sticky top, light gray background.
- **Rows:** Alternating subtle background or hover effect (`hover:bg-gray-50`).
- **Columns:** Item Name, SKU, Category, Stock, Threshold, Status, Actions.
- **Actions Column:** Quick inline '+' and '-' buttons to update stock with 1 click (satisfying PRD requirement: *Minimal clicks for updating stock*).

### 2.3 Forms & Inputs
- **Inputs:** White background, 1px solid border (`border-gray-300`), rounded (`rounded-md`).
- **Focus State:** Ring in Primary color to ensure accessibility (`focus:ring-indigo-500 focus:border-indigo-500`).
- **Buttons:**
  - Primary: Solid Indigo background, White text.
  - Secondary: White background, gray text, gray border.
  - Destructive: Red background, White text.

---

## 3. Wireframes & Screen Specifications

### 3.1 Inventory Dashboard
A central hub for quick insights and immediate actions.

**Layout Structure:**
1. **Top Bar:** 
   - Search input (Global search by Name/SKU).
   - Notification Bell (showing number of low stock alerts).
2. **Summary Cards (Top Row):** 
   - Total Items, Low Stock Items (Orange), Out of Stock (Red).
3. **Main Content Area:**
   - **Recent Alerts Section:** A quick overview of out-of-stock or low-stock items requiring immediate attention.
   - **Main Inventory Table:** A paginated or scrollable table displaying all items.

**Wireframe (Table Section):**
```text
[Filter: All Categories v]  [Filter: Status v]        [ + Add Item ]
--------------------------------------------------------------------
Item Name    | SKU    | Category | Stock | Threshold | Status   | Update
--------------------------------------------------------------------
Widget A     | W-01   | Tools    |  45   | 20        | [Healthy]| [-] [+]
Widget B     | W-02   | Tools    |  18   | 20        | [Low]    | [-] [+]
Widget C     | W-03   | Parts    |   0   | 10        | [Out]    | [-] [+]
```

### 3.2 Add Inventory Item (Slide-over / Drawer)
Instead of taking the user to a new page, opening a slide-over panel from the right keeps them in context.

**Fields (Vertical Layout):**
- **Basic Info:** Item Name*, SKU*, Category*
- **Stock Details:** Initial Quantity*, Reorder Threshold*
- **Pricing & Supply:** Unit Price*, Supplier Name
- **Footer Actions:** [ Cancel ] [ Save Item ]

### 3.3 Update Stock (Inline & Modal)
**Inline (Preferred for speed):**
The `[-]` and `[+]` buttons directly in the dashboard table allow 1-click increments/decrements.
**Manual Adjustment (Modal):**
Clicking the actual stock number opens a small modal to input a specific quantity and a mandatory *Reason* (Restocking, Sale, Damage), generating the required StockTransaction.

### 3.4 Low Stock Alerts
- **Visuals:** Any item at or below its threshold immediately gets the Orange (Low) or Red (Out of Stock) badge.
- **Dedicated View:** A toggle or filter tab on the dashboard titled "Alerts (3)" that filters the table to only show items requiring reordering.

### 3.5 Search and Filters
- **Location:** Top of the inventory table.
- **Search Bar:** Real-time filtering by SKU or Item Name.
- **Dropdowns:** 
  - Category (e.g., Tools, Parts)
  - Status (Healthy, Low Stock, Out of Stock)

---

## 4. Responsive Design Details
- **Desktop:** Sidebar navigation + full table view.
- **Tablet:** Collapsed sidebar (icons only) + responsive table (hiding less critical columns like Category or Threshold if space is tight).
- **Mobile:** Bottom navigation bar. The table converts into a "Card List" view, where each item is a card showing Name, SKU, Status badge, and quick +/- buttons.

---

### End of UI Specifications
*These specifications are to be delivered to the Frontend Developer for implementation using React/Next.js and Tailwind CSS.*
