# Company Link Portal

A lightweight internal link portal for centralized access to company documents and resources.

## Overview

Company Link Portal is a simple static web page designed to help internal users access important company links from one centralized place. It provides a clean, responsive, and mobile-friendly interface with search functionality.

## Features

- Centralized internal company links
- Responsive layout for desktop and mobile
- Search by link name or description
- Dark/light mode interface
- Bootstrap Icons integration
- Installable Link Portal with offline access to the portal and Project Survey
- Social sharing preview metadata
- Static HTML, CSS, and JavaScript with no build process required
- Project Survey Submit sends generated Excel/PDF files as Gmail attachments with Google OAuth

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Bootstrap Icons
- Google Fonts
- Gmail API

## Usage

Open `index.html` directly in a browser, or deploy it to any static hosting service.

### Install and use Link Portal offline

Open the deployed HTTPS site while connected. On iPhone, use Safari's Share
menu, choose **Add to Home Screen**, and enable **Open as Web App** if shown.
In Chrome on Android or Chrome/Edge on desktop, use the browser's **Install app**
option. The Link Portal icon opens Home, with Project Survey available from the
link list. You can also use both pages from a normal browser tab.

Open the installed app while connected and wait for the underlined check mark
on the left side of the footer. Link search, survey editing, local drafts,
documentation photos, Excel import/export, and PDF download then work offline.
External links and Gmail Submit need an internet connection.

On iPhone, existing Safari drafts stay in Safari. To move a survey with its
photos, download its Excel file in Safari and open it in the installed app
using **Load from Excel**, then **Save**. The existing 20 MB import limit applies.

For local development, the Service Worker and PWA cache are disabled on
`localhost`, `127.0.0.1`, and `::1`. Reloading after the local server stops then
shows the server connection failure. Use the deployed HTTPS site for testing
offline behavior. Increment the cache version in `service-worker.js` whenever
a file in its precache list changes, and deploy the worker and assets together.
The update becomes active once all windows and tabs using the previous version
are closed.

### Configure Google Submit

For the Project Survey submit workflow, serve the app over HTTP(S), create a
Google Cloud OAuth client, enable Gmail API, then fill
`project-survey.config.js`:

Use `project-survey.config.example.js` as the template. The real
`project-survey.config.js` is ignored by Git so local Google settings and email
addresses do not get committed.

```js
window.PROJECT_SURVEY_GOOGLE_CONFIG = {
  clientId: "your-application-client-id",
  notifyTo: "your-email@example.com",
  subjectPrefix: "New Project Survey Form",
};
```

The OAuth client must be a Web application with an Authorized JavaScript origin
that matches the site origin, for example `https://example.com`. For local
testing, add an origin such as `http://localhost:8000`.

Required Google OAuth scopes:

- `https://www.googleapis.com/auth/gmail.send`
- `https://www.googleapis.com/auth/userinfo.email`

The Save button only stores a local draft. The Submit button stores a local
draft, prompts Google login when needed, and sends the generated Excel/PDF files
as Gmail attachments. This
browser-based setup does not use a client secret.

Documentation photos accept JPG, PNG, HEIC, and HEIF files up to 20 MB. HEIC and
HEIF photos are converted locally to JPEG when the browser cannot decode them
natively. The fallback converter is vendored in `assets/vendor/heic-to/` and
loaded only when needed.

## Load a Survey from Excel

In Project Survey Form, select **Load**, then **Load from Excel** in Load Documents.
Choose an `.xlsx` downloaded from this app. The file is read locally in the
browser and loaded as an editable draft. Click **Save** to store it in Saved
Forms and enable Download or Submit. Saving the same customer and project
updates the existing saved form.

The importer checks the `Survey` sheet, metadata, section headers, quantities,
and dropdown values before replacing the current form. Unsaved changes require
confirmation. Notes are optional, including older exports without a Notes column.
Files with formulas, error cells, or an incompatible structure are rejected.
Limits: 20 MB per file, 20,000 worksheet rows, and 32 worksheet columns.

SheetJS CE 0.20.3 is vendored in `assets/vendor/sheetjs/` and loaded only when
reading an Excel file. No Google login or file upload is involved.

Run the import regression tests with Node.js:

```sh
node --test tests/project-survey-import.test.cjs
```

## Unsaved Document Protection

Project Survey Form prompts before **New**, loading a saved document, importing
Excel, or **Back to Home** replaces unsaved work. Choose **Save & Continue**,
**Discard Changes**, or **Cancel**. Failed validation or browser storage writes
stop the pending action. Imported Excel documents still require an explicit Save.
Opening or searching Load Documents does not replace the current form.

The Load Documents modal also provides **Backup** and **Restore** for all saved
forms and documentation photos. Backup downloads a versioned JSON file locally.
Restore validates the file, keeps unique local forms, and asks how to handle
conflicts when Customer and Project match. **Merge** keeps the local conflict,
while **Replace Conflicts** uses the backup version. Unsaved changes require
confirmation before a restore is applied.

Saved forms use browser IndexedDB so documentation photos are stored as binary
data instead of filling the smaller Web Storage quota. Existing localStorage
drafts are migrated automatically and removed from the old storage only after
the IndexedDB copy is verified. Browsers without IndexedDB fall back to the
legacy localStorage behavior.

Refresh, tab close, and browser navigation use the browser's standard warning
only while changes are unsaved. Returning fields to their saved values removes
the warning. Browsers control this dialog and may not show it during forced
shutdowns, especially on mobile. This protection does not auto-save or recover drafts.

Functional browser checks require Playwright and its Chromium browser available
to Node.js (or `CHROME_EXECUTABLE` pointing to a local Chrome installation):

```sh
node tests/project-survey-unsaved.browser.cjs
```

The checks start and stop a temporary local server, block external services,
and do not take screenshots.

## Project Structure

```text
.
├── assets
│   └── images
├── index.html
├── main.js
├── project-survey.config.js
├── project-survey.html
├── project-survey.js
├── styles.css
└── README.md
```

## Deployment Options

This project can be deployed using:

- GitHub Pages
- Vercel
- Netlify
- Internal company server
- Static hosting via cPanel or Nginx

## Customization

To add or update internal links, edit the `internalLinks` array inside `main.js`.

Example:

```js
{
  name: "Document Proposal Project",
  category: "Documentation",
  description: "Project proposal documents and related files.",
  icon: "bi-file-earmark-text",
  url: "https://example.com",
  badge: ""
}
```

## Author

Developed by Wahyu.

## License

This project is intended for internal company use.
