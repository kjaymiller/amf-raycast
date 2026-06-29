# All My Favs — Raycast Extension

Save URLs to your self-hosted [all-my-favs](https://github.com/kjaymiller/all-my-favs) bookmark instance without leaving Raycast.

## Commands

- **Add Bookmark** — a form to save a URL with an optional title, tags, description, notes, and source. Prefills the URL **and title from your active browser tab** (falling back to a URL on the clipboard) and offers your existing tags in a picker plus a free-text field for new ones.
- **Save Active Tab** — a one-shot command that saves the URL of the current browser tab immediately. Accepts an optional **tags** argument typed right in the root search.
- **Save URL from Clipboard** — a one-shot command that grabs an `http(s)` URL from the clipboard and saves it immediately. Also accepts an optional **tags** argument.

## Adding tags

- In **Add Bookmark**: pick from your existing tags, and/or type new ones (comma- or space-separated) in the *New Tags* field.
- In the quick commands: type tags in the command's **argument** field, e.g. `tech:python reading`.
- **Default Tags** (preferences) are merged into every save.

All tags follow the all-my-favs `tag:subtag` contract — lowercase alphanumeric segments joined by colons. Invalid tags are rejected before the bookmark is sent.

## Reading the active tab

The browser commands resolve the current tab in two ways, in order:

1. The **[Raycast Browser Extension](https://www.raycast.com/browser-extension)** — broadest browser support (Chrome, Arc, Brave, Edge, Firefox, …) with no automation prompts. Install it for the best experience.
2. **AppleScript** fallback against running browsers — Chromium-family (Chrome, Arc, Brave, Edge, Vivaldi, Opera, …) and WebKit (Safari, Orion). macOS will ask to allow automation the first time.

If neither finds a tab, **Add Bookmark** falls back to a URL on the clipboard.

## Setup

Open the extension preferences and set:

| Preference     | Required | Default                       | Notes                                                          |
| -------------- | -------- | ----------------------------- | -------------------------------------------------------------- |
| Instance URL   | no       | `https://favs.kjaymiller.dev` | Base URL of your all-my-favs instance.                         |
| API Key        | **yes**  | —                             | Sent as `Authorization: Bearer <key>`.                        |
| Default Tags   | no       | —                             | Comma/space-separated tags applied to every new bookmark.      |

## How it works

Both commands `POST /api/bookmarks` on your instance. Because `url` is the natural
key server-side, saving the same URL again **updates** the existing bookmark rather
than creating a duplicate.

Tags follow the all-my-favs `tag:subtag` contract (lowercase, alphanumeric segments
joined by colons) and are validated client-side before submitting.

## Development

```bash
npm install
npm run dev      # launches the extension in Raycast (requires the Raycast app)
npm run build
npm run lint
```
