# The 2027 Ledger — a year in days

A private tracker for 2027. There is no account. Your data stays in your browser.

## Open it

Keep all files in this folder together.

**Simple way:** open `index.html` in your browser (Chrome, Edge, Firefox, or Safari).

## Install it as an app

No Python is needed.

1. Open the web version: https://the-2027-ledger-tkgbpz-preview.freebuff.site/
2. In the app, go to **Settings → Install as app → Install app**.
3. In Safari on iPhone or iPad, use **Share → Add to Home Screen**.
4. The app then opens in its own window and works offline.

If you do not see **Install app**, open the browser menu and choose **Install app** in Chrome or Edge, or **Add to Home Screen** in Safari. The install button is not available when a page is opened as a file. Use the web link for the install.

## What is inside

- **Overview:** year heatmap, today's habits, mood, note, streaks, and year stats.
- **Calendar:** a calendar for each month, with notes listed beside it.
- **Goals:** a short list of big aims for 2027, with a progress slider.
- **Review:** a weekly review page, saved as you type.
- **Settings:** light, dark, or automatic theme; planning mode for future days; backup and restore; install; erase data.

Starter habits are included. Select a habit in the Streaks card to edit or remove it.

## Future days and planning mode

Future days stay locked until they arrive. To fill days ahead (or test the app), turn on **Planning mode** in Settings or from the button on a locked day. Streaks and year stats only count days up to today.

Weeks run from Monday to Sunday and are clipped to 2027. Week 1 is 1–3 January; week 53 is 27–31 December.

## Backups

Your data is saved in this browser only. Clearing browser data, using another browser, or moving to another computer will not carry it over.

In **Settings → Backup**, select **Save backup file** to download a `.json` file. Use **Load backup file** to restore it. Keep the file private if your notes are personal.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page |
| `styles.css` | The look, including dark mode |
| `app.js` | All the logic and data saving |
| `manifest.webmanifest` | Lets the browser install the app |
| `sw.js` | Keeps the app working offline |
| `icon-*.png` | App icons |

Your data is stored under the key `ledger-2027-v1` in this browser's local storage.
