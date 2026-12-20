# Permissions and trust boundaries

[manifest.json](extension/manifest.json) declares Manifest V3. The only named API permission is **storage**. Site access is also significant.

| Access | Purpose and scope |
| --- | --- |
| storage | Local settings, saved lists and reviews, plus temporary recording and import state in session storage. |
| https://talishar.net/* and https://www.talishar.net/* | All paths, including matching frames. At document start, wire.js runs in the page's MAIN world and wraps fetch to observe supported traffic. bridge.js relays filtered events. These scripts can interact with page data while signed in. |
| https://fabrary.net/decks/* and https://www.fabrary.net/decks/* | fabrary.js runs on matching deck pages at document idle. A requested import checks the tab and deck ID and reads the rendered list. |
| Toolbar and background service worker | Open the review dashboard, show status, route messages and clean up session data when tabs close. The worker opens import tabs and navigates them. No broad tabs permission is declared. |
| Gallery image origin | Extension pages allow local images and HTTPS images from the single Legend Story Studios bucket listed in the manifest. See [privacy](PRIVACY.md). |

The extension declares no separate host_permissions, cookies, browsing history, downloads or native messaging permission. An export uses a browser download link. The extension-page policy restricts scripts to local files and sets connect-src to none. This restriction does **not** disable networking by the sites where content scripts run. Page access is a meaningful trust decision even with a short permission list.

Review changes to the manifest, page scripts, worker and external URLs on every update. Unpacked installations use the files in the selected directory. Protect that directory from unwanted edits.
