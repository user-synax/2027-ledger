<div align="center">

<img src="icon-192.png" width="96" height="96" alt="The 2027 Ledger app icon">

# The 2027 Ledger

**A quiet, private tracker for 2027.**

Habits, mood, notes, goals, weekly reviews, and monthly reviews — all in one calm place.

[![Open the app](https://img.shields.io/badge/open_the_app-now-173f34?style=for-the-badge)](https://user-synax.github.io/2027-ledger/)
[![Offline ready](https://img.shields.io/badge/offline-ready-173f34?style=for-the-badge)](#install-as-an-app)
[![No account](https://img.shields.io/badge/no_account-required-7fb896?style=for-the-badge)](#your-data-stays-yours)
[![Installable app](https://img.shields.io/badge/installable-app-e3b563?style=for-the-badge)](#install-as-an-app)

</div>

---

## ✨ What it is

The 2027 Ledger is a small web app for looking back on your year. Tick a habit, add a mood and a note, and watch your year fill in as a heatmap.

It is made for one person: you. There is no sign-up, no feed, and no one else watching.

> **Future days stay locked until they arrive.** Turn on **Planning mode** in Settings when you want to fill days ahead.

## 📸 A look inside

| Overview | Calendar |
| --- | --- |
| ![Overview of The 2027 Ledger](screenshots/overview.jpg) | ![Calendar view](screenshots/calendar.jpg) |

<p align="center"><img src="screenshots/review.jpg" alt="Weekly review" width="720"></p>

<p align="center"><em>Screenshots use sample data.</em></p>

## 🚀 Open it now

**Use it in your browser:** [the-2027-ledger-tkgbpz-preview.freebuff.site](https://user-synax.github.io/2027-ledger/)

**Use it from the files:** open `index.html` in Chrome, Edge, Safari, or Firefox. Keep all files in the same folder.

No Python. No build step. No terminal.

## 📲 Install as an app

1. Open the [web version](https://user-synax.github.io/2027-ledger/).
2. Go to **Settings → Install as app → Install app**.
3. Open **2027 Ledger** from your Start menu, Applications, or home screen.

| Browser | Install path |
| --- | --- |
| Chrome / Edge | **Settings → Install as app**, or the browser menu → **Install app** |
| Safari on iPhone / iPad | **Share → Add to Home Screen** |
| Firefox | Open the web version; use Chrome or Edge for the app install |

After install, the app opens in its own window and works offline.

## 🧭 A look inside

| Section | What it does |
| --- | --- |
| **Overview** | A full-year heatmap, today's habits, mood, note, streaks, and year stats. |
| **Calendar** | A month-by-month calendar with notes listed beside it. |
| **Goals** | A short list of big aims for 2027, each with a progress slider. |
| **Review** | Weekly and monthly review pages that save as you type. |
| **Settings** | Light, dark, or automatic theme; planning mode; backup and restore; install; erase data. |

### Small details that matter

- **Starter habits:** Move for 20 minutes, Read 10 pages, and Plan tomorrow. Select a habit in the Streaks card to edit or remove it.
- **Mood and notes:** Click any day in the heatmap or calendar to open it.
- **Streaks:** Current and best streaks, plus perfect days and a month-by-month view.
- **Weeks:** Monday to Sunday, clipped to 2027. Week 1 is 1–3 January; week 53 is 27–31 December.
- **Weekly and monthly reviews:** Use the **Weekly / Monthly** switch at the top of Review. Future weeks and months stay locked until they arrive.
- **Planning mode:** Fill future days ahead, backfill a missed day, or test the app. Streaks and year stats only count days up to today.

## 🔒 Your data stays yours

- **No account.** No sign-up, no email, no profile.
- **No analytics.** No tracking scripts.
- **No cloud storage.** Your entries stay in the browser on your device.
- **Backups are yours.** Save a `.json` file from **Settings → Save backup file**. Load it on another browser or computer with **Load backup file**.

> **Keep a backup.** Clearing browser data, using another browser, or moving to another computer will not carry your entries over. A backup is the safe way to move your year.

Your data is stored under the key `ledger-2027-v1` in this browser's local storage.

## 🛠 Built simply

Plain **HTML**, **CSS**, and **JavaScript**. No framework, no package install, no build step.

| File | Purpose |
| --- | --- |
| `index.html` | The page shell |
| `styles.css` | The look, including dark mode |
| `app.js` | All the logic and data saving |
| `manifest.webmanifest` | Lets the browser install the app |
| `sw.js` | Keeps the app working offline |
| `icon-*.png` | App icons |
| `screenshots/` | Real screenshots used in this README |
| `.nojekyll` | Keeps GitHub Pages from processing the files |

## 🧪 What has been checked

Tested in a Chrome-based browser with a simulated date in March 2027:

- Habit ticks, the day editor, mood, and notes
- Streaks, heatmap, calendar, and year stats
- Planning mode, weekly reviews, and monthly reviews
- Goals, theme switching, backup and restore
- The offline files and the install card

The install card shows **Ready to install**. The actual install and a real file download were not completed in the test browser.

## 🤝 Found a bug?

Open an issue on [GitHub](https://github.com/user-synax/2027-ledger/issues). Please do not paste personal notes or backup files into an issue.

---

<div align="center">

**Made for a calmer 2027.**

[Open the app](https://user-synax.github.io/2027-ledger/) · [View the code](https://github.com/user-synax/2027-ledger)

</div>
