# Shopping List Generator - Context Ledger

## Project Overview

**Application Name:** Shopping List Generator  
**Repository:** pconniff1-tech/Shopping-List-Maker  
**Repository URL:** https://github.com/pconniff1-tech/Shopping-List-Maker  
**Current Version:** 1.0.5  
**License:** ISC  
**Author:** pconniff1-tech  

### Purpose
A desktop application built with Electron that helps users:
- Create and manage shopping lists organized by store aisles
- Customize aisle order and naming conventions per store layout
- Save weekly shopping lists with item quantities and generation history
- Generate organized shopping lists based on selected items
- Print shopping lists with custom formatting
- Automatic app updates via GitHub releases

### Technology Stack
- **Framework:** Electron (v41.0.4)
- **Database:** better-sqlite3 (SQLite wrapper, v12.8.0)
- **Build/Distribution:** electron-builder (v26.8.1) with GitHub releases
- **Auto-Update:** electron-updater (v6.8.3)
- **Build Target:** Windows NSIS installer
- **Module Type:** CommonJS

---

## Database Schema

### Database Location
- **File:** `shopping-list.db`
- **Path:** `{appData}/Shopping List Generator/shopping-list.db`
- **Driver:** better-sqlite3 (SQLite3)

### Tables

#### `items`
Stores individual shopping items with aisle assignments.

| Column | Type | Constraints | Purpose |
|--------|------|-------------|---------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique item identifier |
| name | TEXT | NOT NULL | Item name (e.g., "Milk", "Bread") |
| aisle | TEXT | NOT NULL | Aisle location (e.g., "Dairy", "Bakery") |
| created_at | TEXT | NOT NULL | ISO 8601 timestamp of creation |
| updated_at | TEXT | NOT NULL | ISO 8601 timestamp of last modification |

**Indexes:** Name order is case-insensitive (COLLATE NOCASE)  
**Migration Notes:** Legacy `ailment` column is removed during initialization if present

#### `aisle_order`
Defines the custom ordering and sequence of aisles.

| Column | Type | Constraints | Purpose |
|--------|------|-------------|---------|
| aisle | TEXT | PRIMARY KEY | Unique aisle name |
| order | INTEGER | NOT NULL | Display/sort order sequence |

**Default Aisles (if empty on init):**
1. Produce
2. Dairy
3. Meat
4. Bakery
5. Frozen
6. Pantry
7. Health
8. Household

#### `weekly_lists`
Stores saved shopping lists with associated items and quantities.

| Column | Type | Constraints | Purpose |
|--------|------|-------------|---------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique weekly list identifier |
| date | TEXT | NOT NULL | Date identifier for the weekly list |
| item_ids | TEXT | NOT NULL | JSON-encoded object of item IDs with quantities |
| generated_at | TEXT | NOT NULL | ISO 8601 timestamp of list creation/update |

**Data Format:** `item_ids` is stored as JSON: `{ "itemId": "quantity", ... }`

---

## Project Structure

```
Shopping List Generator/
├── app.js                 # Electron main process, window management, IPC handlers
├── renderer.js            # UI state management and DOM manipulation
├── preload.js             # Secure IPC bridge to expose API to renderer
├── db.js                  # Database initialization and CRUD operations
├── index.html             # UI template (25.1 KB, contains all UI markup and styles)
├── package.json           # Project metadata and dependencies
├── package-lock.json      # Locked dependency versions
├── Context_ledger.md      # This file
├── Icons/
│   └── Shoppinglistapp.ico # Windows installer icon
├── print/                 # Generated output files
│   └── combined_output.html
├── dist/                  # Build output directory (not in git)
├── node_modules/          # Dependencies (not in git)
└── .vscode/               # VS Code workspace settings
```

---

## Dependencies

### Production Dependencies
- **better-sqlite3** (^12.8.0): High-performance SQLite3 bindings for Node.js
- **electron-updater** (^6.8.3): Automatic updates from GitHub releases

### Development Dependencies
- **electron** (^41.0.4): Framework for building desktop applications
- **electron-builder** (^26.8.1): Packaging and distribution tool
- **electron-rebuild** (^3.2.9): Rebuilds native modules for Electron
- **dotenv** (^18.0.10): Environment variable management for secure token storage (v1.0.5+)

### Installation
```bash
npm install
```

---

## Build Configuration (electron-builder)

### App Metadata
- **App ID:** com.yourname.shopping-list-generator
- **Product Name:** Shopping List Generator
- **Target:** Windows NSIS installer
- **Icon:** Icons/Shoppinglistapp.ico

### Build Options
- **One-click install:** Disabled (allows custom installation directory)
- **Custom installation directory:** Enabled
- **Auto-update:** GitHub releases (pconniff1-tech/Shopping-List-Maker)
- **Publish:** Automatic on `npm run dist`

### Build Commands
```bash
npm start          # Run in development mode
npm run dist       # Build and publish to GitHub (requires GH_TOKEN in .env)
npm test           # (not configured)
```

### Release Publishing (v1.0.5+)
Releases are published automatically to GitHub using dotenv for secure token management:

1. **Setup (one-time):**
   - Create GitHub Personal Access Token or use fine-grained token
   - Add to `.env` file: `GH_TOKEN=github_pat_xxxx`
   - `.env` is in `.gitignore` (never committed)

2. **Build & Publish:**
   ```bash
   npm run dist
   ```
   - Builds Windows NSIS installer
   - Signs executable with signtool
   - Creates GitHub release with tag
   - Uploads installer and block map for delta updates

3. **Result:**
   - Release appears at: https://github.com/pconniff1-tech/Shopping-List-Maker/releases
   - Users with auto-update enabled are notified
   - Block map enables efficient delta updates

See `RELEASE.md` for complete build documentation.

---

## IPC API Reference

The application uses Electron's IPC (Inter-Process Communication) for secure main-renderer communication.

### Item Management
- **`db.getItems()`** → `Promise<Item[]>` - Get all items sorted by name
- **`db.addItem(item)`** → `Promise<Item>` - Add new item with name and aisle
- **`db.updateItem(item)`** → `Promise<Item>` - Update existing item
- **`db.deleteItem(id)`** → `Promise<number>` - Delete item, returns change count

### Aisle Management
- **`db.getAisleOrder()`** → `Promise<Aisle[]>` - Get current aisle ordering
- **`db.setAisleOrder(aisles)`** → `Promise<Aisle[]>` - Set custom aisle order/names

### List Generation
- **`db.generateList(ids)`** → `Promise<Item[]>` - Generate sorted list from selected items
- **`db.saveWeeklyList(date, quantities)`** → `Promise<WeeklyList>` - Save new weekly list
- **`db.updateWeeklyList(id, date, quantities)`** → `Promise<WeeklyList>` - Update existing weekly list
- **`db.getWeeklyList(id)`** → `Promise<WeeklyList>` - Retrieve single weekly list
- **`db.getWeeklyLists()`** → `Promise<WeeklyList[]>` - Get all weekly lists (newest first)
- **`db.deleteWeeklyList(id)`** → `Promise<number>` - Delete weekly list, returns change count

### Application
- **`app.getVersion()`** → `Promise<string>` - Get current app version
- **`app.checkForUpdates()`** → `Promise<void>` - Check for available updates
- **`app.installUpdate()`** → `Promise<void>` - Quit and install pending update
- **`app.print(htmlContent)`** → `Promise<boolean>` - Print HTML content, returns success status

### Events
- **`update-status`** - Emitted with `{ type, ... }` where type is:
  - `'available'` - `{ version, currentVersion }`
  - `'not-available'` - `{ version }`
  - `'progress'` - `{ percent }`
  - `'downloaded'` - `{ version }`
  - `'error'` - `{ message }`

---

## UI Features

### Main Features
1. **Item Management**
   - Add items with custom aisle assignments
   - Edit existing items
   - Delete items
   - Search and filter items
   - Sort by name or aisle
   - **Quantity controls (v1.0.5):** Dedicated minus/plus buttons with editable number field
     - Larger click targets than spinner arrows
     - Number field still editable by typing
     - Buttons increment/decrement by 1

2. **Aisle Customization**
   - Reorder aisles to match store layout
   - Customize aisle names
   - Add helpful hints per aisle (with smart defaults)
   - Persist custom configurations

3. **Weekly Lists**
   - Save shopping lists with dates and quantities
   - Regenerate from saved weekly list templates
   - View history of generated lists
   - Edit and delete saved lists
   - **Auto-populate date field (v1.0.5):** Selected date (or today) now shows in field after save
     - Provides visual confirmation of saved date
     - Makes it obvious where to change the date if needed

4. **Shopping List Output**
   - Generate organized shopping lists
   - Sort by aisle order, then alphabetically within aisles
   - Support item quantities
   - Print with formatting

5. **Application**
   - Auto-update notifications with progress
   - Manual update checking
   - Responsive UI with custom help text

---

## Running Session Log

### Application Lifecycle
1. **Initialization**
   - Electron app launches
   - userData path set to: `{appData}/Shopping List Generator`
   - Database initialized at: `{appData}/Shopping List Generator/shopping-list.db`
   - Window created: 1000x760px, no menu bar
   - Auto-updater checks for updates

2. **Runtime**
   - Main window loads `index.html`
   - Renderer process manages UI state
   - Main process handles all database operations via IPC
   - Auto-updater monitors for new releases

3. **Shutdown**
   - Graceful window close on cross-platform compatibility
   - Database connection closes on process exit

### Recent Git History
```
b7f51d2 Add dotenv setup for secure GitHub token management
6527b82 v1.0.5 - Improve quantity controls and date field UX
480096f v1.0.4 - Fix userData path before app ready so db is always found
7136660 v1.0.3 - Fix database path mismatch between dev and installed app
fe4187a v1.0.2 - UI and update improvements
84bf224 Initial commit
```

**Latest Release:** v1.0.5 (Quantity controls redesign & date field auto-population)

---

## Development Notes

### Key Patterns
1. **Process Isolation:** Main process handles all database I/O, renderer communicates via IPC
2. **Context Isolation:** Enabled for security; renderer has access only to exposed API
3. **Data Persistence:** Stored in SQLite at app-data location, not in source tree
4. **Auto-Update:** Automatic checks on app startup, manual triggers available
5. **Migration Support:** Database schema evolution handled on initialization

### Common Development Tasks
- **Adding new DB feature:** Add IPC handler in `app.js`, function in `db.js`, and API method in `preload.js`
- **UI updates:** Modify `index.html` and `renderer.js` state/handlers
- **Testing locally:** `npm start` launches dev window (DevTools disabled in production build)
- **Building release:** `npm run dist` creates NSIS installer and publishes to GitHub

### Known Issues & Resolutions
- **Database path mismatch:** Fixed in v1.0.3; path now set before `app.whenReady()` in v1.0.4
- **Legacy schema:** Automatic migration removes obsolete `ailment` column on init

---

## Configuration & Environment

### Storage Locations
- **Windows:** `C:\Users\{user}\AppData\Roaming\Shopping List Generator\`
- **Database:** `shopping-list.db` in above directory
- **LocalStorage:** Browser-based, stores custom aisle help text

### Build Artifacts
- **Installer:** `out/Shopping List Generator Setup 1.0.4.exe` (after build)
- **Dist:** `dist/` folder (not in git)
- **Logs:** `*.log` files (not in git)

### Auto-Update Configuration
- **Provider:** GitHub releases
- **Owner:** pconniff1-tech
- **Repository:** Shopping-List-Maker
- **Channel:** Latest release (stable)

---

## Security Considerations

1. **Context Isolation:** Enabled to prevent renderer from accessing Node APIs
2. **Node Integration:** Disabled in BrowserWindow
3. **Remote Module:** Disabled
4. **Preload Bridge:** Only necessary APIs exposed to renderer via `contextBridge`
5. **User Data:** Stored locally in app-data directory, not cloud-synced by default

---

## Future Considerations

- Test suite (currently none configured)
- Multi-store support (currently single-store design)
- Cloud sync capability
- Mobile/web version
- Advanced recipe/meal planning features
- Integration with grocery store APIs for prices
