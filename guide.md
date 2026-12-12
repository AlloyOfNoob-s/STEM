# STEM Codebase Developer Guide

> **Scope:** This guide is based on the supplied Repomix snapshot of the repository. The snapshot excludes every `*.json` file (including `package.json`) and compresses portions of source files. The documented architecture and behavior below are grounded in the files that are present; missing build scripts, dependency versions, and omitted implementation details are called out rather than guessed.

## 1. High-Level Architecture

STEM is a browser-based, TypeScript-driven club website with a single-page, multi-section layout. The root `index.html` supplies the persistent shell (navigation, login panel, boot overlay, and six section containers). `src/main.ts` is the application entry point and imports the feature initializers. Each section's HTML is stored separately under `src/views/`; `mountViews.ts` imports those fragments as raw strings using Vite's `?raw` import convention and mounts them into the matching `data-view-slot` containers.

The feature modules then attach behavior to the mounted markup. Navigation is coordinated by a shared `PageId` type and section navigator. Other modules own their section-specific interaction state, such as the activity log CLI, the hardware-product CRT tuner, software-tape controls, contact transceiver, and customization workbench. The repository is therefore primarily a client-rendered UI: the visible section content and the interaction controllers are bundled with the frontend rather than being fetched from a content API in the inspected snapshot.

A small Google Apps Script backend exists alongside the frontend. Its implemented HTTP handler accepts a `POST` action named `uploadFile` and writes a text or base64 payload to Google Drive. The backend is not shown being called by the frontend in this snapshot. Likewise, the authentication-related Apps Script helper is not a complete login API, and `backend/Code.gs` is empty.

### Data flow and components

```mermaid
flowchart TD
    Browser[Browser] --> Index[index.html\nPersistent shell and section slots]
    Index --> Main[src/main.ts\nApplication bootstrap]
    Main --> Boot[bootScreen / startup checks]
    Main --> Mount[mountViews.ts\nImport HTML fragments with ?raw]
    Mount --> Views[src/views/*.html\nHome, event, item, software, contact, customize]
    Views --> Slots[Six data-view-slot containers]
    Slots --> Features[src/features/*.ts\nDOM event handlers and UI state]
    Features --> Nav[sectionNav + navigation types]
    Features --> Home[Home tabs and visual effects]
    Features --> Event[Activity CLI and log inspector]
    Features --> Item[Hardware catalog / CRT tuner]
    Features --> Software[Software tape player]
    Features --> Contact[Contact transceiver]
    Features --> Customize[Live customization workbench]
    Features --> Styling[src/styles/*.css\nTokens and section styles]

    subgraph Separate backend utility
      GAS[Google Apps Script doPost]
      GAS --> Drive[Google Drive folder]
      Auth[Auth.gs + sha256.gs\nToken helper only]
    end
    Frontend -. "No frontend request path is visible in this snapshot" .-> GAS
```

**Important boundary:** do not assume that the login panel or contact form currently sends data to the Apps Script project. The supplied frontend bundle contains UI controllers for those areas, but no verifiable endpoint configuration or frontend-to-GAS request is present in the captured source. Treat the Apps Script upload handler as a separate integration until that connection is implemented and tested.

## 2. Directory & Module Map

### Repository root

| Path | Responsibility |
|---|---|
| `index.html` | Active application shell and entry into `src/main.ts`. Defines the boot overlay, global navigation, login markup, and six view slots. |
| `README.md` | Currently only contains the project heading; it does not document setup. |
| `LICENSE` | Repository license. |
| `Auth.auth` | Credential-like artifact. Do not expose its contents or commit a live secret; rotate it if it is an active credential. |
| `public/images/` | Static public images, including the site banner and logo. |

### `src/`

| Path | Responsibility |
|---|---|
| `src/main.ts` | Frontend composition root. Imports the boot controller, view mounting, navigation, and feature initializers. It also imports `src/assets/auth.png` and contains asset-digest/verification helpers. |
| `src/views/` | HTML fragments for the six page sections: `home.html`, `event.html`, `item.html`, `software.html`, `contact.html`, and `customize.html`. They provide the DOM structure and `id`/`data-*` hooks consumed by feature modules. |
| `src/features/mountViews.ts` | Imports the view fragments with `?raw` and inserts them into the appropriate section slots. |
| `src/features/sectionNav.ts` | Validates and changes the active `PageId`; coordinates scrolling between the major sections and exposes a navigator interface. |
| `src/types/navigation.ts` | Defines the allowed page IDs and the `isPageId` type guard. |
| `src/features/layoutTabs.ts` | Implements the home page's in-section index tabs and keeps the active tab synchronized with scrolling. |
| `src/features/bootScreen.ts` | Controls boot progress, status messages, glitch pulse, and dismissal of the startup overlay. |
| `src/features/authMenu.ts` | Controls the login-panel open/close state and login-versus-registration presentation. The snapshot does not establish a working auth transport. |
| `src/features/activityCli.ts` | Parses activity CLI commands, filters/sorts log entries, selects an activity, and updates the inspector/output area. |
| `src/features/itemCrtTv.ts` | Defines the `TvItem` catalog model and drives the hardware-products CRT interface, channel selection, dial interaction, and product display. |
| `src/features/sofware.ts` | Defines the `SoftwareTape` model and drives the software cartridge/tape player. The filename is spelled `sofware.ts` in the repository. |
| `src/features/contact.ts` | Drives the radio/transceiver-style contact UI, preset frequencies, pointer-based tuning, and contact-form interactions. |
| `src/features/customize.ts` | Owns the live customization workbench: CSS custom properties, palette/CRT/motion controls, presets, JSON preview, and reset/apply interactions. |
| `src/features/logoStatic.ts` | Initializes the animated/static overlay effect for the site logo. |
| `src/features/spacerGlide.ts` | Handles a visual spacer/glide effect used by the shell. |
| `src/features/renda.ts` | Adapter that exposes the 3D “Renda” stage to the application. |
| `src/features/renda/` | Three.js implementation: `rendaStage.ts` mounts the stage, `wireText.ts` builds outlined 3D text, and `springTilt.ts` adds pointer-driven spring tilt. |
| `src/assets/auth.png` | Local asset imported by the startup code for the seal/asset verification path. |
| `src/styles/` | CSS split by concern: `tokens.css` (design tokens), `shell.css` (global shell), `sections.css` (section layout), `boot.css`, `home.css`, `event-cli.css`, `item.css`, `software.css`, `contact.css`, and `customize.css`. |
| `src/vite.d.ts` | Includes Vite client type declarations. |
| `src/archive/` | Earlier/archived implementation (`index.html`, `script.ts`, `renda.ts`, `style.css`). The archive HTML references paths that do not match the current tree, so use the root `index.html` as the active entry point. |

### `backend/`

| Path | Responsibility |
|---|---|
| `backend/Data.gs` | Implements `doPost`, handles the `uploadFile` action, creates a Drive file, and returns JSON containing the created file's ID, name, and URL. |
| `backend/Auth.gs` | Builds a SHA-256 account token from supplied account/time fields and the `TOKEN_PEPPER` Script Property. It does not define a complete authentication flow. |
| `backend/sha256.gs` | Implements the SHA-256-to-hex helper and a small digest test function. |
| `backend/Code.gs` | Empty in the supplied snapshot. |

## 3. Core Workflows

### 3.1 Application startup and section navigation

1. The browser loads the root `index.html`. Its static shell includes the boot overlay, top navigation, login panel, and six empty section slots.
2. `src/main.ts` is loaded as an ES module. The entry point imports the boot controller, view mounter, navigation controller, and feature initializers. It also contains helpers for computing a digest and verifying the imported `auth.png` asset.
3. `mountViews.ts` imports each `src/views/*.html` fragment as raw text and mounts it into the matching `data-view-slot` element.
4. The feature initializers bind behavior to the IDs and `data-*` attributes inside those fragments. The boot controller updates and eventually dismisses the loading overlay.
5. The top navigation changes the active section through `sectionNav.ts`. `PageId`/`isPageId` constrain navigation to known section IDs. On the home section, `layoutTabs.ts` handles the smaller index that scrolls to home subsections.

### 3.2 Browse and inspect club activities

1. `src/views/event.html` supplies the activity entries. Each entry exposes a code and its date, category, title, location, description, and image through `data-*` attributes.
2. The user submits a command in the activity CLI, clicks a quick-command chip, or selects an activity entry.
3. `activityCli.ts` handles the command, updates the CLI output, and applies a keyword filter to the visible entries. The module also has helpers for selection, sorting, command-line completion, and count-chip updates.
4. Selecting an entry updates the inspector panel with that activity's identifying details and image. The `open ACT-01`-style commands shown in the view are the intended entry-selection interaction.

### 3.3 Tune the hardware-product catalog

1. `itemCrtTv.ts` works with a `TvItem` model containing a code, version, category, title, description, specifications, and image.
2. The module builds the catalog list and keeps the featured CRT display synchronized with the selected item.
3. A user can select a channel from the quick index, use previous/next controls, interact with the dial by pointer, use the mouse wheel, or use the dial's keyboard controls.
4. The module resolves the selected channel, updates the dial/readout and active states, and refreshes the featured image, title, description, category, and specs. A small CLI also advertises `ls`, `open`, `next`, `prev`, `filter`, and `clear` interactions.

### 3.4 Browse software “tapes”

1. `src/views/software.html` defines the tape cards and the player display. The visible catalog contains a PID line-follower simulator, a sensor-monitor UI, and an ultrasonic/motor-driver kit.
2. `sofware.ts` models each item as a `SoftwareTape` and initializes the cartridge player.
3. Selecting a card changes the active tape and synchronizes the player display/status. Previous, next, play/pause, and flip controls are wired by the feature module.

### 3.5 Send feedback and customize the interface

**Contact:** `contact.html` provides four preset topics (question, collaboration, bug report, and suggestion), a name/email/message form, a character counter, and direct email/Facebook links. `contact.ts` handles preset selection and frequency-needle movement, including dragging and previous/next controls. The captured source does not confirm where a submitted message is delivered; the email and social links are separate direct-contact paths.

**Customization:** `customize.html` exposes workbench racks for palette, CRT, motion, fit, layout, breakers, lab, and patches. `customize.ts` applies values to CSS custom properties for a live preview, synchronizes motion/bezier controls and a JSON preview, supports copy/apply/reset actions, and restores root variables. The view labels the workbench `NO_SAVE // LIVE_UI`, so treat these changes as a live local preview rather than persisted user settings.

### Separate backend workflow: upload a file to Google Drive

This is an available backend endpoint, not a frontend workflow verified in the snapshot:

1. Send a JSON `POST` request to the deployed Apps Script web-app URL with `action: "uploadFile"`, plus `fileName`, `content`, optional `mimeType`, and optional `isBase64`.
2. `doPost(e)` parses `e.postData.contents` and accepts only the `uploadFile` action.
3. It resolves the destination folder from Script Property `DRIVE_FOLDER_ID`, falling back to `body.folderId`; if neither is supplied, it returns an error.
4. `uploadFileToDrive()` creates a text blob or base64-decoded blob and stores it in the selected Drive folder.
5. The JSON response is `{ ok: true, file: { id, name, url } }`; errors are returned as `{ ok: false, error }`.

## 4. Setup & Configuration

### Frontend local development

The project structure indicates a Vite + TypeScript frontend: `src/vite.d.ts` references Vite client types, and `mountViews.ts` uses Vite's `?raw` HTML import convention. The 3D feature imports Three.js add-ons. However, the supplied Repomix snapshot excludes `package.json` and all other JSON files, so the exact package manager, dependency versions, scripts, and build commands cannot be confirmed from this artifact.

Use the original repository checkout (with its package manifest and lockfile), then run the scripts defined there. The expected Vite-style workflow is:

```bash
# From the repository root, after restoring package.json and its lockfile
npm install
npm run dev
```

Check the available scripts with `npm run`. Use the repository's declared build/preview scripts rather than assuming their names. If the package manifest is also missing from the original checkout, it must be reconstructed before the frontend can be installed reliably. At minimum, the active source requires Vite-compatible handling of TypeScript and `?raw` imports, TypeScript tooling, and the `three` package; the exact versions are not visible here.

The root `index.html` is the active page. Do not launch `src/archive/index.html` as the current app without repairing its outdated script/style paths.

### External services and runtime dependencies

- **Google Fonts:** the root HTML loads Cascadia Code and Share Tech Mono from `fonts.googleapis.com`; internet access is needed for those fonts, although local/system font fallbacks are present in CSS/HTML.
- **Three.js:** the `renda` feature imports `FontLoader` and `TextGeometry` from Three.js add-ons to render the 3D wire-text stage.
- **Google Apps Script / Google Drive:** required only for the backend upload utility. The frontend's current snapshot does not show a configured Apps Script URL or a request to this endpoint.
- **Images:** the site logo and banner are local assets under `public/images/`; several example activity/product cards use `placehold.co` image URLs.

### Apps Script properties

| Property | Used by | Behavior |
|---|---|---|
| `DRIVE_FOLDER_ID` | `backend/Data.gs` | Preferred destination folder for uploaded files. If absent, the request body may supply `folderId`. Configure this as a Script Property for a fixed destination. |
| `TOKEN_PEPPER` | `backend/Auth.gs` | Added to the account-token input before SHA-256 hashing. The helper defaults to an empty string when the property is missing. Set a high-entropy secret if this helper is retained. |

To use the backend, copy the `.gs` files into an Apps Script project, configure the required Script Properties, grant the script the appropriate Drive access, and deploy a web app exposing `doPost`. Choose deployment access deliberately and add request authentication/authorization before exposing file creation to untrusted callers. The handler in this snapshot contains no explicit caller authentication check.

### Environment variables

No frontend `.env` file, `import.meta.env` usage, `process.env` usage, or `VITE_*` variable is visible in the supplied snapshot. The two named configuration values above are **Apps Script Script Properties**, not frontend environment variables.

## Implementation Notes and Gaps

- The Repomix export explicitly excludes `*.json`; this hides the package manifest and prevents verification of install/build scripts and dependency versions. The export also compresses portions of source files, so some event-handler internals cannot be audited from this snapshot alone.
- `README.md` contains only `# STEM`; it is not a setup guide.
- `backend/Code.gs` is empty. `Auth.gs` contains a token-construction helper, not login/register endpoints or a credential store. A fast SHA-256 digest should not be treated as a password-storage scheme; use a purpose-built password-hashing design if implementing real authentication.
- `Data.gs` accepts a caller-supplied `folderId` when the Script Property is missing, and the shown `doPost` handler has no explicit authorization check, file-size limit, or content validation. Restrict access and validate inputs before deployment.
- `Auth.auth` appears to be a credential-like file. Keep it out of public documentation and version control; rotate the value if it is live.
- The contact form and login UI should be treated as presentation/interaction until their submission and authentication destinations are explicitly connected and tested.
