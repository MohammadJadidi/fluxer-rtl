# Kanda Chat RTL for Fluxer

A privacy-conscious Chrome extension that adds polished right-to-left chat messages, bundled Vazir typography, and Persian calendar dates to Fluxer without changing the rest of the interface.

## Compatibility

- Fluxer Web: `https://web.fluxer.app`
- Fluxer Canary: `https://web.canary.fluxer.app`
- Kanda Chat: `https://circle.kanda.ir`
- Other Fluxer self-hosted deployments on any HTTP or HTTPS origin
- Multiple Fluxer releases through stable ARIA/data attributes plus CSS-module fallbacks

Official deployments work automatically. On another self-hosted domain, open the extension popup and select **فعال‌سازی روی این دامنه**. Chrome grants access only to that origin; the extension does not request permanent access to every website.

## Features

- RTL message text and composer
- Right-aligned avatars, author information, replies, attachments, embeds, and media
- Vazir regular and bold fonts bundled locally—no remote font requests
- Persian calendar dates and Persian digits
- Compact timestamps that do not create extra grid columns
- Per-origin opt-in for arbitrary self-hosted instances
- Reversible global on/off switch

## Install locally

1. Download and extract the release ZIP.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the extracted folder containing `manifest.json`.

## Privacy and permissions

- `storage`: remembers the enabled state and approved self-hosted origins.
- `activeTab`: detects Fluxer when the popup is opened.
- `scripting`: activates the extension after the user approves a self-hosted origin.
- Optional site access is requested one origin at a time.
- The extension does not read, transmit, or store message contents.

## Development

The extension uses Manifest V3 and has no build step or runtime dependencies.

After editing:

1. Select **Reload** on the extension card.
2. Refresh Fluxer.
3. Validate `manifest.json` and JavaScript syntax before packaging.
