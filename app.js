(function () {
  'use strict';

  /* ============================== Constants ============================== */

  const YEAR = 2027;
  const YEAR_START_KEY = '2027-01-01';
  const YEAR_END_KEY = '2027-12-31';
  const TOTAL_DAYS = 365;
  const STORAGE_KEY = 'ledger-2027-v1';
  const WEB_APP_URL = 'https://user-synax.github.io/2027-ledger/';
  const TAB_IDS = ['overview', 'calendar', 'goals', 'review', 'settings'];

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAYS_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const WEEKDAYS_MIN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const MOODS = [
    { id: 'great', emoji: '😄', label: 'Great' },
    { id: 'good', emoji: '🙂', label: 'Good' },
    { id: 'okay', emoji: '😐', label: 'Okay' },
    { id: 'low', emoji: '😔', label: 'Low' },
    { id: 'rough', emoji: '😣', label: 'Rough' }
  ];

  const EMOJIS = ['🏃', '📖', '💧', '🧘', '🥗', '😴', '✍️', '🗒️', '🎸', '🧹', '💊', '🚭', '💰', '🌱', '☀️', '🚲', '🏋️', '🎨', '🧠', '📵', '🙏', '🦷', '🍎', '🐕', '🎯'];

  const GOAL_IDEAS = ['Move more', 'Read 12 books', 'Save money', 'Learn a skill', 'Travel somewhere new', 'Be more present'];

  const ICON_PATHS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.4 4.4 6 6M18 18l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.4 19.6 6 18M18 6l1.6-1.6"/>',
    moon: '<path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7Z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    download: '<path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M5 20h14"/>',
    upload: '<path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 20h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l.8 13h9.4l.8-13M10 11v5M14 11v5"/>',
    chevronLeft: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    chevronRight: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    arrowRight: '<path d="M5 12h14m0 0-5.5-5.5M19 12l-5.5 5.5"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    install: '<path d="M12 3v11m0 0 4-4M12 14l-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'
  };

  const CHECK_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';

  function icon(name, size) {
    const s = size || 18;
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || '') + '</svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ============================== DOM refs ============================== */

  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modalRoot');
  const toastEl = document.getElementById('toast');
  const importFile = document.getElementById('importFile');

  /* ============================== Dates ============================== */

  function pad2(n) { return String(n).padStart(2, '0'); }
  function keyFromDate(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dateFromKey(k) {
    const p = String(k).split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2], 12);
  }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function keyAddDays(k, n) { return keyFromDate(addDays(dateFromKey(k), n)); }
  function todayKey() { return keyFromDate(new Date()); }
  function dayNumber(k) {
    const p = String(k).split('-').map(Number);
    return Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
  }
  function diffDays(a, b) { return dayNumber(b) - dayNumber(a); }
  function weekdayIdx(k) { return (dateFromKey(k).getDay() + 6) % 7; }
  function yearKey(monthIdx, day) { return YEAR + '-' + pad2(monthIdx + 1) + '-' + pad2(day); }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, Number(n) || 0)); }
  function uid(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  const ALL_DAYS = Array.from({ length: TOTAL_DAYS }, function (_, i) { return keyAddDays(YEAR_START_KEY, i); });
  const WEEK_STARTS = (function () {
    const first = addDays(dateFromKey(YEAR_START_KEY), -weekdayIdx(YEAR_START_KEY));
    return Array.from({ length: 53 }, function (_, i) { return keyFromDate(addDays(first, i * 7)); });
  })();
  const MONTH_KEYS = Array.from({ length: 12 }, function (_, m) { return YEAR + '-' + pad2(m + 1); });

  function clampToday() {
    const t = todayKey();
    if (t < YEAR_START_KEY) return null;
    if (t > YEAR_END_KEY) return YEAR_END_KEY;
    return t;
  }
  function focusDayKey() {
    const t = todayKey();
    if (t < YEAR_START_KEY) return YEAR_START_KEY;
    if (t > YEAR_END_KEY) return YEAR_END_KEY;
    return t;
  }

  function fmtLong(k, opts) {
    const d = dateFromKey(k);
    const withYear = !opts || opts.year !== false;
    return WEEKDAYS_LONG[weekdayIdx(k)] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (withYear ? ' ' + d.getFullYear() : '');
  }
  function fmtShort(k) {
    const d = dateFromKey(k);
    return WEEKDAYS_SHORT[weekdayIdx(k)] + ' ' + d.getDate() + ' ' + MONTHS_SHORT[d.getMonth()];
  }
  function fmtRange(a, b) {
    const da = dateFromKey(a), db = dateFromKey(b);
    if (da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear()) {
      return da.getDate() + '–' + db.getDate() + ' ' + MONTHS[da.getMonth()] + ' ' + db.getFullYear();
    }
    return da.getDate() + ' ' + MONTHS_SHORT[da.getMonth()] + ' – ' + db.getDate() + ' ' + MONTHS_SHORT[db.getMonth()] + ' ' + db.getFullYear();
  }
  function fmtRangeCompact(a, b) {
    const da = dateFromKey(a), db = dateFromKey(b);
    if (da.getMonth() === db.getMonth()) return da.getDate() + '–' + db.getDate() + ' ' + MONTHS_SHORT[da.getMonth()];
    return da.getDate() + ' ' + MONTHS_SHORT[da.getMonth()] + ' – ' + db.getDate() + ' ' + MONTHS_SHORT[db.getMonth()];
  }
  function fmtDateTime(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  function moodById(id) { return MOODS.find(function (m) { return m.id === id; }) || null; }
  function moodLabel(id) { const m = moodById(id); return m ? m.label : ''; }

  /* ============================== Storage ============================== */

  let storageOK = true;
  let storageWarned = false;

  function readRaw() {
    try { return localStorage.getItem(STORAGE_KEY); }
    catch (e) { storageOK = false; return null; }
  }

  let toastTimer = null;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  function saveState() {
    state.updatedAt = new Date().toISOString();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) {
      storageOK = false;
      if (!storageWarned) {
        storageWarned = true;
        toast('This browser is blocking saves. Save a backup before you close the app.');
      }
    }
  }

  function safeObj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }

  function starterHabits() {
    const created = todayKey();
    return [
      { id: 'h-move', name: 'Move for 20 minutes', emoji: '🏃', schedule: [0, 1, 2, 3, 4, 5, 6], createdAt: created },
      { id: 'h-read', name: 'Read 10 pages', emoji: '📖', schedule: [0, 1, 2, 3, 4, 5, 6], createdAt: created },
      { id: 'h-plan', name: 'Plan tomorrow', emoji: '🗒️', schedule: [0, 1, 2, 3, 4, 5, 6], createdAt: created }
    ];
  }

  function defaultState() {
    return {
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: null,
      habits: starterHabits(),
      days: {},
      goals: [],
      reviews: {},
      monthReviews: {},
      settings: { theme: 'auto', planning: false, lastBackupAt: null }
    };
  }

  function normalizeState(raw) {
    raw = safeObj(raw);
    const base = defaultState();
    const s = {
      version: 1,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : base.createdAt,
      updatedAt: null,
      habits: [],
      days: {},
      goals: [],
      reviews: {},
      monthReviews: {},
      settings: { theme: 'auto', planning: false, lastBackupAt: null }
    };

    const rs = safeObj(raw.settings);
    s.settings.theme = ['auto', 'light', 'dark'].indexOf(rs.theme) >= 0 ? rs.theme : 'auto';
    s.settings.planning = rs.planning === true;
    s.settings.lastBackupAt = typeof rs.lastBackupAt === 'string' ? rs.lastBackupAt : null;

    if (Array.isArray(raw.habits)) {
      const seen = {};
      raw.habits.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        let id = typeof item.id === 'string' && item.id ? item.id : uid('h');
        if (seen[id]) id = uid('h');
        seen[id] = true;
        const name = typeof item.name === 'string' ? item.name.trim().slice(0, 60) : '';
        if (!name) return;
        let schedule = Array.isArray(item.schedule)
          ? Array.from(new Set(item.schedule.filter(function (n) { return Number.isInteger(n) && n >= 0 && n <= 6; })))
          : [0, 1, 2, 3, 4, 5, 6];
        if (!schedule.length) schedule = [0, 1, 2, 3, 4, 5, 6];
        schedule.sort(function (a, b) { return a - b; });
        const created = typeof item.createdAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.createdAt) ? item.createdAt : YEAR_START_KEY;
        s.habits.push({
          id: id,
          name: name,
          emoji: typeof item.emoji === 'string' && item.emoji ? item.emoji.slice(0, 12) : '🎯',
          schedule: schedule,
          createdAt: created
        });
      });
    }

    const habitIds = {};
    s.habits.forEach(function (h) { habitIds[h.id] = true; });
    const rawDays = safeObj(raw.days);
    Object.keys(rawDays).forEach(function (k) {
      if (ALL_DAYS.indexOf(k) < 0) return;
      const d = safeObj(rawDays[k]);
      const done = Array.isArray(d.done) ? Array.from(new Set(d.done.filter(function (id) { return typeof id === 'string' && habitIds[id]; }))) : [];
      const mood = MOODS.some(function (m) { return m.id === d.mood; }) ? d.mood : '';
      const note = typeof d.note === 'string' ? d.note.slice(0, 4000) : '';
      if (done.length || mood || note.trim()) s.days[k] = { done: done, mood: mood, note: note };
    });

    if (Array.isArray(raw.goals)) {
      raw.goals.forEach(function (g) {
        if (!g || typeof g !== 'object') return;
        const title = typeof g.title === 'string' ? g.title.trim().slice(0, 100) : '';
        if (!title) return;
        s.goals.push({
          id: typeof g.id === 'string' && g.id ? g.id : uid('g'),
          title: title,
          why: typeof g.why === 'string' ? g.why.slice(0, 2000) : '',
          progress: clamp(Math.round(Number(g.progress) || 0), 0, 100),
          updatedAt: typeof g.updatedAt === 'string' ? g.updatedAt : null
        });
      });
    }

    const rawReviews = safeObj(raw.reviews);
    Object.keys(rawReviews).forEach(function (k) {
      if (WEEK_STARTS.indexOf(k) < 0) return;
      const r = safeObj(rawReviews[k]);
      const well = typeof r.well === 'string' ? r.well.slice(0, 2000) : '';
      const change = typeof r.change === 'string' ? r.change.slice(0, 2000) : '';
      const focus = typeof r.focus === 'string' ? r.focus.slice(0, 2000) : '';
      if (well.trim() || change.trim() || focus.trim()) s.reviews[k] = { well: well, change: change, focus: focus };
    });

    const rawMonthReviews = safeObj(raw.monthReviews);
    Object.keys(rawMonthReviews).forEach(function (k) {
      if (MONTH_KEYS.indexOf(k) < 0) return;
      const r = safeObj(rawMonthReviews[k]);
      const well = typeof r.well === 'string' ? r.well.slice(0, 2000) : '';
      const change = typeof r.change === 'string' ? r.change.slice(0, 2000) : '';
      const focus = typeof r.focus === 'string' ? r.focus.slice(0, 2000) : '';
      if (well.trim() || change.trim() || focus.trim()) s.monthReviews[k] = { well: well, change: change, focus: focus };
    });

    return s;
  }

  function loadState() {
    const raw = readRaw();
    if (!raw) return defaultState();
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.habits)) return defaultState();
      return normalizeState(parsed);
    } catch (e) {
      return defaultState();
    }
  }

  function defaultCalMonth() {
    const t = todayKey();
    if (t < YEAR_START_KEY) return 0;
    if (t > YEAR_END_KEY) return 11;
    return dateFromKey(t).getMonth();
  }
  function weekIndexFromKey(k) {
    return clamp(Math.floor((dayNumber(k) - dayNumber(WEEK_STARTS[0])) / 7), 0, 52);
  }
  function defaultReviewIdx() { return weekIndexFromKey(todayKey()); }
  function defaultMonthReviewIdx() {
    const t = todayKey();
    if (t < YEAR_START_KEY) return 0;
    if (t > YEAR_END_KEY) return 11;
    return dateFromKey(t).getMonth();
  }

  let state = loadState();
  const ui = { tab: 'overview', calMonth: 0, reviewIdx: 0, reviewMode: 'week', monthReviewIdx: 0 };
  ui.calMonth = defaultCalMonth();
  ui.reviewIdx = defaultReviewIdx();
  ui.monthReviewIdx = defaultMonthReviewIdx();

  /* ============================== Computations ============================== */

  function habitById(id) { return state.habits.find(function (h) { return h.id === id; }) || null; }
  function scheduledFor(k) {
    const wd = weekdayIdx(k);
    return state.habits.filter(function (h) { return h.schedule.indexOf(wd) >= 0; });
  }
  function isHabitDone(k, id) {
    const d = state.days[k];
    return !!(d && Array.isArray(d.done) && d.done.indexOf(id) >= 0);
  }

  function dayStat(k) {
    const sched = scheduledFor(k);
    const rec = state.days[k];
    const doneSet = {};
    if (rec && Array.isArray(rec.done)) rec.done.forEach(function (id) { doneSet[id] = true; });
    let doneCount = 0;
    sched.forEach(function (h) { if (doneSet[h.id]) doneCount++; });
    const total = sched.length;
    const ratio = total ? doneCount / total : 0;
    const level = doneCount === 0 ? 0 : (doneCount >= total ? 4 : Math.min(3, Math.max(1, Math.ceil(ratio * 3))));
    const note = rec && typeof rec.note === 'string' ? rec.note.trim() : '';
    const mood = rec && rec.mood ? rec.mood : '';
    return {
      key: k,
      total: total,
      doneCount: doneCount,
      ratio: ratio,
      level: level,
      perfect: total > 0 && doneCount === total,
      mood: mood,
      note: note,
      hasContent: !!(doneCount > 0 || mood || note)
    };
  }

  function habitStats(habit, cutoff) {
    const empty = { eligibleCount: 0, done: 0, best: 0, current: 0, rate: null };
    if (!cutoff) return empty;
    const eligible = [];
    for (let i = 0; i < ALL_DAYS.length; i++) {
      const k = ALL_DAYS[i];
      if (k > cutoff) break;
      if (k < habit.createdAt) continue;
      if (habit.schedule.indexOf(weekdayIdx(k)) < 0) continue;
      eligible.push(k);
    }
    let done = 0, best = 0, run = 0;
    eligible.forEach(function (k) {
      if (isHabitDone(k, habit.id)) {
        done++;
        run++;
        if (run > best) best = run;
      } else {
        run = 0;
      }
    });
    let current = 0;
    const t = todayKey();
    for (let i = eligible.length - 1; i >= 0; i--) {
      const k = eligible[i];
      if (isHabitDone(k, habit.id)) current++;
      else if (k === t) continue;
      else break;
    }
    return { eligibleCount: eligible.length, done: done, best: best, current: current, rate: eligible.length ? done / eligible.length : null };
  }

  function perfectStreak(cutoff) {
    if (!cutoff) return { current: 0, best: 0 };
    const active = ALL_DAYS.filter(function (k) { return k <= cutoff && scheduledFor(k).length > 0; });
    let best = 0, run = 0;
    active.forEach(function (k) {
      if (dayStat(k).perfect) { run++; if (run > best) best = run; }
      else run = 0;
    });
    let current = 0;
    const t = todayKey();
    for (let i = active.length - 1; i >= 0; i--) {
      const k = active[i];
      if (dayStat(k).perfect) current++;
      else if (k === t) continue;
      else break;
    }
    return { current: current, best: best };
  }

  function yearStats(cutoff) {
    const stats = {
      elapsed: 0,
      activeDays: 0,
      possible: 0,
      done: 0,
      perfectDays: 0,
      noted: 0,
      rate: null,
      months: MONTHS.map(function () { return { possible: 0, done: 0, perfect: 0, notes: 0, rate: null }; }),
      weekdays: WEEKDAYS_SHORT.map(function () { return { possible: 0, done: 0, rate: null }; }),
      bestMonth: -1,
      bestWeekday: -1
    };
    if (!cutoff) return stats;

    for (let i = 0; i < ALL_DAYS.length; i++) {
      const k = ALL_DAYS[i];
      if (k > cutoff) break;
      stats.elapsed++;
      const d = dayStat(k);
      const mi = dateFromKey(k).getMonth();
      const wi = weekdayIdx(k);
      const m = stats.months[mi];
      const w = stats.weekdays[wi];
      stats.possible += d.total;
      stats.done += d.doneCount;
      m.possible += d.total;
      m.done += d.doneCount;
      w.possible += d.total;
      w.done += d.doneCount;
      if (d.total > 0) stats.activeDays++;
      if (d.perfect) { stats.perfectDays++; m.perfect++; }
      if (d.note) { stats.noted++; m.notes++; }
    }

    stats.rate = stats.possible ? stats.done / stats.possible : null;
    stats.months.forEach(function (m) { m.rate = m.possible ? m.done / m.possible : null; });
    stats.weekdays.forEach(function (w) { w.rate = w.possible ? w.done / w.possible : null; });

    if (stats.done > 0) {
      stats.months.forEach(function (m, i) {
        if (m.rate !== null && (stats.bestMonth < 0 || m.rate > stats.months[stats.bestMonth].rate)) stats.bestMonth = i;
      });
      stats.weekdays.forEach(function (w, i) {
        if (w.rate !== null && (stats.bestWeekday < 0 || w.rate > stats.weekdays[stats.bestWeekday].rate)) stats.bestWeekday = i;
      });
    }
    return stats;
  }

  function monthStats(m, cutoff) {
    const res = { possible: 0, done: 0, perfect: 0, notes: 0, rate: null, hasElapsed: false };
    const dim = new Date(YEAR, m + 1, 0).getDate();
    for (let day = 1; day <= dim; day++) {
      const k = yearKey(m, day);
      if (!cutoff || k > cutoff) continue;
      res.hasElapsed = true;
      const d = dayStat(k);
      res.possible += d.total;
      res.done += d.doneCount;
      if (d.perfect) res.perfect++;
      if (d.note) res.notes++;
    }
    res.rate = res.possible ? res.done / res.possible : null;
    return res;
  }

  function weekDays(idx) {
    const start = WEEK_STARTS[idx];
    const out = [];
    for (let i = 0; i < 7; i++) {
      const k = keyAddDays(start, i);
      if (k >= YEAR_START_KEY && k <= YEAR_END_KEY) out.push(k);
    }
    return out;
  }
  function reviewHasContent(r) {
    return !!(r && ((r.well || '').trim() || (r.change || '').trim() || (r.focus || '').trim()));
  }
  function reviewCount() {
    return Object.keys(state.reviews).filter(function (k) { return reviewHasContent(state.reviews[k]); }).length;
  }
  function monthDays(m) {
    const dim = new Date(YEAR, m + 1, 0).getDate();
    const out = [];
    for (let day = 1; day <= dim; day++) out.push(yearKey(m, day));
    return out;
  }
  function monthReviewCount() {
    const all = state.monthReviews || {};
    return Object.keys(all).filter(function (k) { return reviewHasContent(all[k]); }).length;
  }
  function weeksInMonth(m) {
    const first = yearKey(m, 1);
    const last = yearKey(m, new Date(YEAR, m + 1, 0).getDate());
    const out = [];
    for (let i = 0; i < 53; i++) {
      const days = weekDays(i);
      if (!days.length) continue;
      if (days[days.length - 1] < first || days[0] > last) continue;
      out.push(i);
    }
    return out;
  }

  function scheduleLabel(schedule) {
    if (schedule.length === 7) return 'Every day';
    const key = schedule.join(',');
    if (key === '0,1,2,3,4') return 'Weekdays';
    if (key === '5,6') return 'Weekends';
    return schedule.map(function (i) { return WEEKDAYS_SHORT[i]; }).join(', ');
  }
  function progressText(ds) {
    if (!ds.total) return 'No habits scheduled';
    return ds.doneCount + ' of ' + ds.total + ' done' + (ds.perfect ? ' · Perfect day' : '');
  }
  function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : many);
  }
  function goalStatus(p) {
    if (p >= 100) return { label: 'Complete', cls: 'chip-done' };
    if (p > 0) return { label: 'In progress', cls: 'chip-progress' };
    return { label: 'Not started', cls: 'chip-neutral' };
  }
  function dayAria(k) {
    const ds = dayStat(k);
    const bits = [fmtLong(k)];
    bits.push(ds.total ? ds.doneCount + ' of ' + ds.total + ' habits done' : 'no habits scheduled');
    if (ds.perfect) bits.push('perfect day');
    if (ds.mood) bits.push('mood ' + moodLabel(ds.mood));
    if (ds.note) bits.push('has a note');
    if (k > todayKey()) bits.push('upcoming day');
    return bits.join('. ') + '.';
  }

  /* ============================== Theme and header ============================== */

  let deferredInstallPrompt = null;

  function isStandalone() {
    return !!((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true);
  }
  function effectiveTheme() {
    const pref = state.settings.theme;
    if (pref === 'light' || pref === 'dark') return pref;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  function applyTheme() {
    const dark = effectiveTheme() === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0d1614' : '#173f34');
    syncHeader();
  }
  function syncHeader() {
    Array.from(document.querySelectorAll('.tabs [data-tab]')).forEach(function (btn) {
      const on = btn.dataset.tab === ui.tab;
      btn.classList.toggle('active', on);
      if (on) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
    const tt = document.getElementById('themeToggle');
    if (tt) {
      const dark = effectiveTheme() === 'dark';
      tt.innerHTML = icon(dark ? 'sun' : 'moon', 18);
      tt.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      tt.title = dark ? 'Switch to light' : 'Switch to dark';
    }
    const top = document.getElementById('installTop');
    if (top) {
      const show = !!deferredInstallPrompt && !isStandalone();
      top.hidden = !show;
      if (show) top.innerHTML = icon('install', 16) + ' Install app';
    }
  }

  /* ============================== Overview pieces ============================== */

  function renderHero() {
    const t = todayKey();
    let line, sub, pct = 0;
    if (t < YEAR_START_KEY) {
      const days = diffDays(t, YEAR_START_KEY);
      line = days === 1 ? '1 day until the year begins.' : days + ' days until the year begins.';
      sub = 'Your first check-in opens on ' + fmtLong(YEAR_START_KEY) + '.';
    } else if (t > YEAR_END_KEY) {
      line = 'The year is complete.';
      sub = TOTAL_DAYS + ' days lived. Look back at what you built.';
      pct = 1;
    } else {
      const doy = diffDays(YEAR_START_KEY, t) + 1;
      pct = doy / TOTAL_DAYS;
      line = 'Day ' + doy + ' of ' + TOTAL_DAYS;
      sub = doy === TOTAL_DAYS ? fmtLong(t) + ' · The last day of the year.' : fmtLong(t) + ' · ' + (TOTAL_DAYS - doy) + ' days to go';
    }
    const pctRound = Math.round(pct * 100);
    const R = 74, C = 2 * Math.PI * R;
    return '<section class="hero" aria-labelledby="heroYear">' +
      '<div class="hero-copy">' +
        '<p class="eyebrow hero-eyebrow">A year in days</p>' +
        '<h1 id="heroYear">2027</h1>' +
        '<p class="hero-line">' + esc(line) + '</p>' +
        '<p class="hero-sub">' + esc(sub) + '</p>' +
        (state.settings.planning ? '<p class="hero-note">Planning mode is on. Future days are open.</p>' : '') +
      '</div>' +
      '<div class="hero-dial" role="img" aria-label="Year progress: ' + pctRound + ' percent">' +
        '<svg viewBox="0 0 180 180" aria-hidden="true">' +
          '<circle cx="90" cy="90" r="' + R + '" fill="none" stroke="rgba(248,242,229,0.16)" stroke-width="6"/>' +
          '<circle cx="90" cy="90" r="' + R + '" fill="none" stroke="#e3b563" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(2) + '" transform="rotate(-90 90 90)"' + (pct === 0 ? ' opacity="0"' : '') + '/>' +
        '</svg>' +
        '<div class="hero-dial-text"><strong>' + pctRound + '%</strong><span>of the year</span></div>' +
      '</div>' +
    '</section>';
  }

  function renderTodayCard() {
    const t = todayKey();
    const key = focusDayKey();
    const before = t < YEAR_START_KEY;
    const after = t > YEAR_END_KEY;
    const canEdit = key <= t || state.settings.planning;
    const sched = scheduledFor(key);
    const rec = state.days[key] || { done: [], mood: '', note: '' };
    const doneSet = {};
    (rec.done || []).forEach(function (id) { doneSet[id] = true; });
    let doneCount = 0;
    sched.forEach(function (h) { if (doneSet[h.id]) doneCount++; });
    const allDone = sched.length > 0 && doneCount === sched.length;

    const eyebrow = before ? (state.settings.planning ? 'Planning · up first' : 'Up first') : (after ? 'The final day' : (state.settings.planning ? 'Today · planning' : 'Today'));
    const countPill = sched.length
      ? '<div class="today-count' + (allDone ? ' complete' : '') + '"><strong>' + doneCount + '</strong><span>of ' + sched.length + ' done</span></div>'
      : '';

    let listHtml = '';
    if (!state.habits.length) {
      listHtml = '<div class="empty-inline"><p>No habits yet. Add the first one, then tick it off each day.</p><button type="button" class="btn btn-secondary btn-sm" data-action="new-habit">' + icon('plus', 16) + 'Add a habit</button></div>';
    } else if (!sched.length) {
      listHtml = '<div class="empty-inline"><p>A free day. No habits are scheduled for this date.</p></div>';
    } else {
      listHtml = '<div class="check-list">' + sched.map(function (h) {
        if (!canEdit) {
          return '<button type="button" class="check-row locked" disabled><span class="cbx"></span><span class="habit-emoji" aria-hidden="true">' + esc(h.emoji) + '</span><span class="check-label">' + esc(h.name) + '</span></button>';
        }
        const done = !!doneSet[h.id];
        return '<button type="button" class="check-row' + (done ? ' done' : '') + '" data-action="toggle-day-habit" data-date="' + key + '" data-id="' + esc(h.id) + '" aria-pressed="' + done + '"><span class="cbx">' + CHECK_SVG + '</span><span class="habit-emoji" aria-hidden="true">' + esc(h.emoji) + '</span><span class="check-label">' + esc(h.name) + '</span><span class="check-word">Done</span></button>';
      }).join('') + '</div>';
    }

    let extra = '';
    if (canEdit) {
      const moodButtons = MOODS.map(function (m) {
        const on = rec.mood === m.id;
        return '<button type="button" class="mood-btn' + (on ? ' selected' : '') + '" data-action="set-mood" data-date="' + key + '" data-mood="' + m.id + '" aria-pressed="' + on + '" title="' + m.label + '"><span class="mood-emoji" aria-hidden="true">' + m.emoji + '</span>' + m.label + '</button>';
      }).join('');
      extra = '<div class="mood-row"><span class="mini-label">Mood</span><div class="mood-btns">' + moodButtons + '</div></div>' +
        '<label class="sr-only" for="todayNote">Note for ' + esc(fmtLong(key)) + '</label>' +
        '<textarea id="todayNote" class="note-input" rows="2" maxlength="4000" data-date="' + key + '" placeholder="A line about today…">' + esc(rec.note || '') + '</textarea>' +
        '<div class="today-foot"><span class="autosave-note">Saves as you type</span><button type="button" class="link-btn" data-action="open-day" data-date="' + key + '">Open the full day ' + icon('arrowRight', 16) + '</button></div>';
    } else {
      extra = '<div class="locked-banner">' + icon('lock', 18) + '<p>This day opens when it arrives on ' + esc(fmtLong(key, { year: false })) + '.</p><button type="button" class="btn btn-secondary btn-sm" data-action="toggle-planning">Turn on planning mode</button></div>';
    }

    return '<section class="card today-card" aria-labelledby="todayTitle">' +
      '<div class="card-head"><div><p class="eyebrow">' + eyebrow + '</p><h2 class="card-title" id="todayTitle">' + fmtLong(key, { year: false }) + '</h2></div>' + countPill + '</div>' +
      listHtml + extra +
    '</section>';
  }

  function renderStreaksCard(cutoff) {
    const ps = perfectStreak(cutoff);
    const hasCutoff = !!cutoff;
    const curText = hasCutoff ? ps.current + ' ' + (ps.current === 1 ? 'day' : 'days') : '—';
    const bestText = hasCutoff ? ps.best + ' ' + (ps.best === 1 ? 'day' : 'days') : '—';

    let rows = '';
    if (state.habits.length) {
      rows = '<div class="streak-list">' + state.habits.map(function (h) {
        const hs = habitStats(h, cutoff);
        const hasElapsed = hs.eligibleCount > 0;
        const cur = hasElapsed ? hs.current : '—';
        const metaBits = [scheduleLabel(h.schedule)];
        metaBits.push(hasElapsed ? 'Best ' + hs.best : 'Best —');
        if (hasElapsed && hs.rate !== null) metaBits.push(Math.round(hs.rate * 100) + '% done');
        const subLabel = hasElapsed ? 'day streak' : (hasCutoff ? 'no days yet' : 'starts 1 Jan');
        return '<button type="button" class="streak-row" data-action="edit-habit" data-id="' + esc(h.id) + '" title="Edit habit">' +
          '<span class="habit-badge" aria-hidden="true">' + esc(h.emoji) + '</span>' +
          '<span class="streak-info"><span class="streak-name">' + esc(h.name) + '</span><span class="streak-meta">' + metaBits.join(' · ') + '</span></span>' +
          '<span class="streak-count"><strong>' + cur + '</strong><span>' + subLabel + '</span></span>' +
        '</button>';
      }).join('') + '</div>';
    } else {
      rows = '<div class="empty-inline"><p>No habits yet. Add one to start a streak.</p><button type="button" class="btn btn-secondary btn-sm" data-action="new-habit">' + icon('plus', 16) + 'Add your first habit</button></div>';
    }

    return '<section class="card streaks-card" aria-labelledby="streaksTitle">' +
      '<div class="card-head"><div><p class="eyebrow">Streaks</p><h2 class="card-title" id="streaksTitle">Keep the chain</h2></div><button type="button" class="btn btn-secondary btn-sm" data-action="new-habit">' + icon('plus', 16) + 'Add habit</button></div>' +
      '<div class="streak-tiles">' +
        '<div class="streak-tile"><span class="streak-tile-label">Perfect-day streak</span><span class="streak-tile-value">' + curText + '</span><span class="streak-tile-sub">' + (hasCutoff ? 'All habits done, in a row' : 'Starts on 1 January') + '</span></div>' +
        '<div class="streak-tile"><span class="streak-tile-label">Best this year</span><span class="streak-tile-value">' + bestText + '</span><span class="streak-tile-sub">Perfect days in a row</span></div>' +
      '</div>' +
      rows +
      '<p class="card-note">Select a habit to edit it. Streaks count scheduled days up to today.</p>' +
    '</section>';
  }

  function renderHeatmapCard() {
    const startWd = weekdayIdx(YEAR_START_KEY);
    const cols = Math.ceil((startWd + TOTAL_DAYS) / 7);
    const today = todayKey();
    let cells = '';
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < 7; r++) {
        const idx = c * 7 + r - startWd;
        if (idx < 0 || idx >= TOTAL_DAYS) {
          cells += '<span class="hm-cell hm-blank" aria-hidden="true"></span>';
          continue;
        }
        const k = ALL_DAYS[idx];
        const ds = dayStat(k);
        const future = k > today;
        let cls = 'hm-cell';
        if (ds.doneCount > 0) cls += ' l' + ds.level;
        if (future && !ds.hasContent) cls += ' future';
        else if (future) cls += ' planned';
        if (k === today) cls += ' today';
        if (ds.note) cls += ' noted';
        const label = dayAria(k);
        cells += '<button type="button" class="' + cls + '" data-action="open-day" data-date="' + k + '" aria-label="' + esc(label) + '" title="' + esc(label) + '"></button>';
      }
    }

    let monthLabels = '';
    MONTHS.forEach(function (name, m) {
      const firstKey = yearKey(m, 1);
      const col = Math.floor((startWd + diffDays(YEAR_START_KEY, firstKey)) / 7);
      monthLabels += '<span class="hm-month" style="left:calc(' + col + ' * var(--hm-step))">' + MONTHS_SHORT[m] + '</span>';
    });
    const width = 'calc(' + cols + ' * var(--hm-step) - var(--hm-gap))';
    const legend = ['', 'l1', 'l2', 'l3', 'l4'].map(function (c) {
      return '<span class="hm-cell ' + c + '" aria-hidden="true"></span>';
    }).join('');

    return '<section class="card heat-card" aria-labelledby="heatTitle">' +
      '<div class="card-head">' +
        '<div><p class="eyebrow">Year view</p><h2 class="card-title" id="heatTitle">The year at a glance</h2></div>' +
        '<div class="heat-legend" aria-hidden="true"><span>Less</span>' + legend + '<span>More</span></div>' +
      '</div>' +
      '<div class="heat-body">' +
        '<div class="heat-weekdays" aria-hidden="true"><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span></span></div>' +
        '<div class="heat-scroll">' +
          '<div class="heat-months" style="width:' + width + '">' + monthLabels + '</div>' +
          '<div class="heat-grid" role="group" aria-label="Heatmap of 2027" style="grid-template-columns:repeat(' + cols + ', var(--hm-size)); grid-template-rows:repeat(7, var(--hm-size));">' + cells + '</div>' +
        '</div>' +
      '</div>' +
      '<p class="scroll-hint">Swipe sideways to see the whole year.</p>' +
      '<p class="heat-foot">Each square is one day. Stronger green means more scheduled habits done. A gold dot marks a note; a ring marks today. Pale outlined squares are days still to come.</p>' +
    '</section>';
  }

  function statTile(label, value, sub) {
    return '<div class="stat-tile"><p class="stat-label">' + label + '</p><div class="stat-value">' + value + '</div><p class="stat-sub">' + sub + '</p></div>';
  }

  function renderStatsCard(cutoff, stats) {
    const today = todayKey();
    const beforeYear = !cutoff;

    const perfectVal = beforeYear ? '—' : String(stats.perfectDays);
    const perfectSub = beforeYear
      ? 'Starts on 1 January'
      : stats.activeDays + ' ' + (stats.activeDays === 1 ? 'day' : 'days') + ' with habits so far';

    const rateVal = (!beforeYear && stats.rate !== null) ? Math.round(stats.rate * 100) + '%' : '—';
    let rateSub;
    if (beforeYear) rateSub = 'Starts on 1 January';
    else if (!stats.possible) rateSub = 'No scheduled habits yet';
    else rateSub = stats.done + ' of ' + stats.possible + ' check-ins';

    const bm = stats.bestMonth;
    const bw = stats.bestWeekday;
    const bmVal = bm >= 0 ? MONTHS[bm] : '—';
    const bmSub = bm >= 0 ? Math.round(stats.months[bm].rate * 100) + '% completion' : (beforeYear ? 'Starts on 1 January' : 'No check-ins yet');
    const bwVal = bw >= 0 ? WEEKDAYS_LONG[bw] : '—';
    const bwSub = bw >= 0 ? Math.round(stats.weekdays[bw].rate * 100) + '% completion' : (beforeYear ? 'Starts on 1 January' : 'No check-ins yet');

    const mini = MONTHS.map(function (name, m) {
      const firstWd = weekdayIdx(yearKey(m, 1));
      const dim = new Date(YEAR, m + 1, 0).getDate();
      let cells = '';
      for (let i = 0; i < firstWd; i++) cells += '<span class="mm-blank" aria-hidden="true"></span>';
      for (let d = 1; d <= dim; d++) {
        const k = yearKey(m, d);
        const ds = dayStat(k);
        const future = k > today;
        let cls = 'mm-cell';
        if (ds.doneCount > 0) cls += ' l' + ds.level;
        if (future && !ds.hasContent) cls += ' future';
        else if (future) cls += ' planned';
        cells += '<span class="' + cls + '" aria-hidden="true"></span>';
      }
      const mr = stats.months[m].rate;
      const pct = mr === null ? '—' : Math.round(mr * 100) + '%';
      return '<button type="button" class="mini-month" data-action="open-month" data-month="' + m + '" aria-label="Open ' + name + ' in the calendar, ' + (pct === '—' ? 'no results yet' : pct + ' completion') + '">' +
        '<span class="mm-head"><span class="mm-name">' + MONTHS_SHORT[m] + '</span><span class="mm-pct">' + pct + '</span></span>' +
        '<span class="mm-weekdays" aria-hidden="true">' + WEEKDAYS_MIN.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</span>' +
        '<span class="mm-grid" aria-hidden="true">' + cells + '</span>' +
      '</button>';
    }).join('');

    return '<section class="card stats-card" aria-labelledby="statsTitle">' +
      '<div class="card-head">' +
        '<div><p class="eyebrow">By the numbers</p><h2 class="card-title" id="statsTitle">The year so far</h2></div>' +
        '<p class="card-head-note">Counts only days that have arrived.</p>' +
      '</div>' +
      '<div class="stat-grid">' +
        statTile('Perfect days', perfectVal, perfectSub) +
        statTile('Completion', rateVal, rateSub) +
        statTile('Best month', bmVal, bmSub) +
        statTile('Best weekday', bwVal, bwSub) +
      '</div>' +
      '<div class="stats-divider"></div>' +
      '<div class="mini-head"><h3>Month by month</h3><p>Select a month to open it in the calendar.</p></div>' +
      '<div class="mini-months">' + mini + '</div>' +
    '</section>';
  }

  function renderOverview() {
    const cutoff = clampToday();
    const stats = yearStats(cutoff);
    return renderHero() +
      '<div class="two-col">' + renderTodayCard() + renderStreaksCard(cutoff) + '</div>' +
      renderHeatmapCard() +
      renderStatsCard(cutoff, stats);
  }

  /* ============================== Calendar ============================== */

  function renderCalendar() {
    const t = todayKey();
    const m = ui.calMonth;
    const name = MONTHS[m];
    const cutoff = clampToday();
    const ms = monthStats(m, cutoff);
    const inYear = t >= YEAR_START_KEY && t <= YEAR_END_KEY;
    const currentMonth = inYear ? dateFromKey(t).getMonth() : -1;
    const lead = weekdayIdx(yearKey(m, 1));
    const dim = new Date(YEAR, m + 1, 0).getDate();

    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<div class="cal-blank" aria-hidden="true"></div>';
    for (let d = 1; d <= dim; d++) {
      const k = yearKey(m, d);
      const ds = dayStat(k);
      const future = k > t;
      let cls = 'cal-day';
      if (ds.doneCount > 0) cls += ' l' + ds.level;
      else if (future && ds.hasContent) cls += ' planned';
      else if (future) cls += ' future';
      if (k === t) cls += ' today';
      const mood = ds.mood ? moodById(ds.mood) : null;
      const frac = ds.doneCount > 0 ? ds.doneCount + '/' + ds.total : '';
      cells += '<button type="button" class="' + cls + '" data-action="open-day" data-date="' + k + '" aria-label="' + esc(dayAria(k)) + '">' +
        '<span class="cal-top"><span class="cal-num">' + d + '</span>' + (mood ? '<span class="cal-mood" aria-hidden="true">' + mood.emoji + '</span>' : '') + '</span>' +
        '<span class="cal-bottom"><span class="cal-frac">' + frac + '</span>' + (ds.note ? '<span class="note-dot" aria-hidden="true"></span>' : '') + '</span>' +
      '</button>';
    }

    const chips = MONTHS_SHORT.map(function (n, i) {
      return '<button type="button" class="month-chip' + (i === m ? ' active' : '') + '" data-action="cal-month" data-month="' + i + '" aria-pressed="' + (i === m) + '">' + n + '</button>';
    }).join('');

    let rateText = '—';
    let caption;
    if (ms.rate !== null) rateText = Math.round(ms.rate * 100) + '%';
    if (!ms.hasElapsed) caption = 'This month has not started yet.';
    else if (ms.possible === 0) caption = 'No habits were scheduled this month.';
    else caption = 'of scheduled habits done this month';
    const barWidth = ms.rate === null ? 0 : Math.round(ms.rate * 100);

    const summary = '<section class="card month-summary" aria-labelledby="msTitle">' +
      '<p class="eyebrow">This month</p>' +
      '<h3 class="card-title ms-title" id="msTitle">' + name + ' 2027</h3>' +
      '<div class="ms-big">' + rateText + '</div>' +
      '<p class="ms-caption">' + caption + '</p>' +
      '<div class="progress-bar" aria-hidden="true"><span class="progress-fill" style="width:' + barWidth + '%"></span></div>' +
      '<dl class="ms-list">' +
        '<div class="ms-row"><dt>Perfect days</dt><dd>' + ms.perfect + '</dd></div>' +
        '<div class="ms-row"><dt>Habit check-ins</dt><dd>' + ms.done + ' of ' + ms.possible + '</dd></div>' +
        '<div class="ms-row"><dt>Days with notes</dt><dd>' + ms.notes + '</dd></div>' +
      '</dl>' +
    '</section>';

    const notes = [];
    const prefix = YEAR + '-' + pad2(m + 1) + '-';
    ALL_DAYS.forEach(function (k) {
      if (k.indexOf(prefix) !== 0) return;
      const ds = dayStat(k);
      if (ds.note) notes.push({ k: k, ds: ds });
    });
    const notesHtml = notes.length
      ? '<div class="notes-list">' + notes.map(function (item) {
          return '<button type="button" class="note-item" data-action="open-day" data-date="' + item.k + '"><span class="note-item-date">' + fmtShort(item.k) + '</span><p class="note-item-text">' + esc(item.ds.note) + '</p></button>';
        }).join('') + '</div>'
      : '<p class="empty-mini">No notes in ' + name + ' yet. Select a day to write one.</p>';

    const notesCard = '<section class="card" aria-labelledby="notesTitle">' +
      '<div class="card-head"><div><p class="eyebrow">Journal</p><h3 class="card-title ms-title" id="notesTitle">Notes in ' + name + '</h3></div><span class="chip chip-neutral">' + notes.length + '</span></div>' +
      notesHtml +
    '</section>';

    const head = '<section class="page-head">' +
      '<div><p class="eyebrow">Calendar</p><h2 class="page-title">Day by day</h2><p class="page-sub">See each month up close. Select any day to add habits, a mood, or a note.</p></div>' +
      (inYear ? '<button type="button" class="btn btn-secondary" data-action="cal-current"' + (m === currentMonth ? ' disabled' : '') + '>' + icon('calendar', 16) + 'This month</button>' : '') +
    '</section>';

    return head +
      '<div class="calendar-layout">' +
        '<section class="card cal-card" aria-label="' + name + ' 2027 calendar">' +
          '<div class="cal-toolbar">' +
            '<button type="button" class="icon-btn" data-action="cal-prev" aria-label="Previous month"' + (m === 0 ? ' disabled' : '') + '>' + icon('chevronLeft', 20) + '</button>' +
            '<h2 class="cal-title">' + name + ' 2027</h2>' +
            '<button type="button" class="icon-btn" data-action="cal-next" aria-label="Next month"' + (m === 11 ? ' disabled' : '') + '>' + icon('chevronRight', 20) + '</button>' +
          '</div>' +
          '<div class="month-chips" role="group" aria-label="Choose a month">' + chips + '</div>' +
          '<div class="cal-weekdays" aria-hidden="true">' + WEEKDAYS_SHORT.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
          '<div class="cal-grid">' + cells + '</div>' +
        '</section>' +
        '<aside class="cal-side">' + summary + notesCard + '</aside>' +
      '</div>';
  }

  /* ============================== Goals ============================== */

  function renderGoalCard(goal, index) {
    const st = goalStatus(goal.progress);
    return '<article class="card goal-card" data-goal-card="' + esc(goal.id) + '">' +
      '<div class="goal-top"><span class="goal-num">' + String(index + 1).padStart(2, '0') + '</span><span class="chip ' + st.cls + ' goal-status">' + st.label + '</span></div>' +
      '<h3 class="goal-title">' + esc(goal.title) + '</h3>' +
      (goal.why ? '<p class="goal-why">' + esc(goal.why) + '</p>' : '') +
      '<div class="goal-progress-row">' +
        '<span class="goal-pct">' + goal.progress + '%</span>' +
        '<input type="range" class="goal-slider" min="0" max="100" step="1" value="' + goal.progress + '" data-goal-id="' + esc(goal.id) + '" aria-label="Progress for ' + esc(goal.title) + '">' +
      '</div>' +
      '<div class="progress-bar" aria-hidden="true"><span class="progress-fill goal-fill" style="width:' + goal.progress + '%"></span></div>' +
      '<div class="goal-foot"><button type="button" class="link-btn" data-action="edit-goal" data-id="' + esc(goal.id) + '">' + icon('edit', 15) + 'Edit goal</button><button type="button" class="link-btn danger push" data-action="delete-goal" data-id="' + esc(goal.id) + '">' + icon('trash', 15) + 'Delete</button></div>' +
    '</article>';
  }

  function renderGoals() {
    const goals = state.goals;
    const total = goals.length;
    const done = goals.filter(function (g) { return g.progress >= 100; }).length;
    const avg = total ? Math.round(goals.reduce(function (sum, g) { return sum + g.progress; }, 0) / total) : 0;

    const head = '<section class="page-head">' +
      '<div><p class="eyebrow">2027 goals</p><h2 class="page-title">What matters this year</h2><p class="page-sub">Big aims, not daily tasks. Add a few, then move the slider as the year goes on.</p></div>' +
      '<button type="button" class="btn btn-primary" data-action="new-goal">' + icon('plus', 18) + 'New goal</button>' +
    '</section>';

    if (!total) {
      const chips = GOAL_IDEAS.map(function (t) {
        return '<button type="button" class="idea-chip" data-action="new-goal" data-title="' + esc(t) + '">' + esc(t) + '</button>';
      }).join('');
      return head +
        '<div class="card empty-state goals-empty">' +
          '<div class="empty-icon">' + icon('target', 28) + '</div>' +
          '<h3>What do you want 2027 to hold?</h3>' +
          '<p>Pick a few big aims. They sit beside your daily habits, not on top of them. Select an idea to start, or write your own.</p>' +
          '<div class="idea-chips">' + chips + '</div>' +
          '<button type="button" class="btn btn-primary" data-action="new-goal">' + icon('plus', 18) + 'Add your own goal</button>' +
        '</div>';
    }

    const summary = '<div class="card goal-summary">' +
      '<div class="goal-summary-left" id="goalSummaryText"><strong>' + done + '</strong> of ' + total + ' complete <span>· 2027 goals</span></div>' +
      '<div class="goal-summary-mid"><div class="progress-bar" aria-hidden="true"><span class="progress-fill" id="goalSummaryFill" style="width:' + avg + '%"></span></div></div>' +
      '<div class="goal-summary-right">Average progress <strong id="goalSummaryAvg">' + avg + '%</strong></div>' +
    '</div>';

    return head + summary + '<div class="goals-grid">' + goals.map(renderGoalCard).join('') + '</div>';
  }

  /* ============================== Weekly review ============================== */

  function recentReviewsHtml() {
    const items = [];
    for (let i = 0; i < 53; i++) {
      const r = state.reviews[WEEK_STARTS[i]];
      if (reviewHasContent(r)) items.push({ i: i, r: r });
    }
    items.sort(function (a, b) { return b.i - a.i; });
    if (!items.length) {
      return '<p class="empty-mini">No reviews yet. Write a few lines for this week and it will appear here.</p>';
    }
    return items.map(function (item) {
      const days = weekDays(item.i);
      const raw = (item.r.focus || '').trim() || (item.r.well || '').trim() || (item.r.change || '').trim();
      const flat = raw.replace(/\s+/g, ' ');
      const snippet = esc(flat.slice(0, 110)) + (flat.length > 110 ? '…' : '');
      return '<button type="button" class="recent-item' + (item.i === ui.reviewIdx ? ' active' : '') + '" data-action="open-review-week" data-idx="' + item.i + '">' +
        '<span class="recent-item-head"><span class="recent-item-title">Week ' + (item.i + 1) + '</span><span class="recent-item-range">' + fmtRangeCompact(days[0], days[days.length - 1]) + '</span></span>' +
        '<p class="recent-item-snippet">' + snippet + '</p>' +
      '</button>';
    }).join('');
  }

  let reviewSavedTimer = null;
  function markReviewSaved() {
    const hint = document.getElementById('reviewSaveHint');
    if (!hint) return;
    hint.textContent = 'Saving…';
    hint.classList.add('saving');
    if (reviewSavedTimer) clearTimeout(reviewSavedTimer);
    reviewSavedTimer = setTimeout(function () {
      const h = document.getElementById('reviewSaveHint');
      if (h) { h.textContent = 'Saved in this browser'; h.classList.remove('saving'); }
    }, 450);
  }
  function updateReviewSidebar() {
    const count = reviewCount();
    const c = document.getElementById('reviewProgressCount');
    if (c) c.textContent = count + ' / 53';
    const f = document.getElementById('reviewProgressFill');
    if (f) f.style.width = Math.round((count / 53) * 100) + '%';
    const list = document.getElementById('recentReviews');
    if (list) list.innerHTML = recentReviewsHtml();
  }

  function renderWeekReview() {
    const idx = clamp(Math.round(ui.reviewIdx), 0, 52);
    ui.reviewIdx = idx;
    const week = WEEK_STARTS[idx];
    const days = weekDays(idx);
    const first = days[0];
    const last = days[days.length - 1];
    const today = todayKey();
    const editable = first <= today || state.settings.planning;
    const status = today < first ? 'Upcoming' : (today > last ? 'Past week' : 'This week');
    const statusCls = status === 'This week' ? 'chip-today' : 'chip-neutral';
    const rec = state.reviews[week] || { well: '', change: '', focus: '' };

    let possible = 0, done = 0, perfect = 0, notes = 0;
    const tiles = days.map(function (k) {
      const ds = dayStat(k);
      const future = k > today;
      possible += ds.total;
      done += ds.doneCount;
      if (ds.perfect) perfect++;
      if (ds.note) notes++;
      let cls = 'week-day';
      if (ds.doneCount > 0) cls += ' l' + ds.level;
      else if (future && ds.hasContent) cls += ' planned';
      else if (future) cls += ' future';
      if (k === today) cls += ' today';
      return '<div class="' + cls + '"><span class="wd-label">' + WEEKDAYS_SHORT[weekdayIdx(k)] + '</span><span class="wd-num">' + dateFromKey(k).getDate() + '</span><span class="wd-frac">' + (ds.doneCount > 0 ? ds.doneCount + '/' + ds.total : '') + '</span></div>';
    }).join('');

    const weekChips = '<div class="week-chips">' +
      '<span class="week-chip"><strong>' + done + '</strong> of ' + possible + ' habits</span>' +
      '<span class="week-chip"><strong>' + perfect + '</strong> ' + (perfect === 1 ? 'perfect day' : 'perfect days') + '</span>' +
      '<span class="week-chip"><strong>' + notes + '</strong> ' + (notes === 1 ? 'note' : 'notes') + '</span>' +
    '</div>';

    const weekOptions = WEEK_STARTS.map(function (wk, i) {
      const wd = weekDays(i);
      return '<option value="' + i + '"' + (i === idx ? ' selected' : '') + '>Week ' + (i + 1) + ' · ' + fmtRangeCompact(wd[0], wd[wd.length - 1]) + '</option>';
    }).join('');

    const dis = editable ? '' : ' disabled';
    const lockBox = editable ? '' : '<div class="review-lock">' + icon('lock', 18) + '<div class="lock-text"><strong>This week is still ahead.</strong>You can write the review when the week begins.</div><button type="button" class="btn btn-secondary btn-sm" data-action="toggle-planning">Turn on planning mode</button></div>';

    const reviewCard = '<section class="card review-card" aria-labelledby="reviewWeekTitle">' +
      '<div class="review-nav">' +
        '<button type="button" class="icon-btn" data-action="review-prev" aria-label="Previous week"' + (idx === 0 ? ' disabled' : '') + '>' + icon('chevronLeft', 20) + '</button>' +
        '<div class="review-title-block"><p class="eyebrow">Week ' + (idx + 1) + ' of 53</p><h2 class="review-week-title" id="reviewWeekTitle">Week ' + (idx + 1) + '</h2><p class="review-range">' + fmtRange(first, last) + '</p></div>' +
        '<button type="button" class="icon-btn" data-action="review-next" aria-label="Next week"' + (idx === 52 ? ' disabled' : '') + '>' + icon('chevronRight', 20) + '</button>' +
      '</div>' +
      '<div class="review-subnav"><span class="chip ' + statusCls + '">' + status + '</span>' +
        '<label class="week-select"><span>Jump to week</span><select id="reviewWeekSelect" aria-label="Jump to week">' + weekOptions + '</select></label>' +
      '</div>' +
      lockBox +
      '<div class="week-glance">' +
        '<div class="week-strip" style="grid-template-columns:repeat(' + days.length + ', minmax(0, 1fr))">' + tiles + '</div>' +
        weekChips +
      '</div>' +
      '<div class="review-form">' +
        '<div class="review-field"><label for="revWell"><span class="rev-num">01</span>What went well?</label><textarea id="revWell" class="textarea" data-review-field="well" rows="3" maxlength="2000" placeholder="Small wins, kind moments, things that worked…"' + dis + '>' + esc(rec.well || '') + '</textarea></div>' +
        '<div class="review-field"><label for="revChange"><span class="rev-num">02</span>What would I change?</label><textarea id="revChange" class="textarea" data-review-field="change" rows="3" maxlength="2000" placeholder="What got in the way? What would make next week easier?"' + dis + '>' + esc(rec.change || '') + '</textarea></div>' +
        '<div class="review-field"><label for="revFocus"><span class="rev-num">03</span>Focus for next week</label><textarea id="revFocus" class="textarea" data-review-field="focus" rows="2" maxlength="2000" placeholder="One or two things that matter most."' + dis + '>' + esc(rec.focus || '') + '</textarea></div>' +
        '<div class="review-foot"><span class="save-hint" id="reviewSaveHint">' + (editable ? 'Saved automatically in this browser' : 'Open when the week begins') + '</span></div>' +
      '</div>' +
    '</section>';

    const count = reviewCount();
    const side = '<aside class="review-side">' +
      '<section class="card"><p class="eyebrow">Review habit</p><div class="rp-big"><span id="reviewProgressCount">' + count + ' / 53</span></div><p class="rp-caption">weeks have a few lines of reflection.</p><div class="progress-bar" aria-hidden="true"><span class="progress-fill" id="reviewProgressFill" style="width:' + Math.round((count / 53) * 100) + '%"></span></div></section>' +
      '<section class="card"><p class="eyebrow">Look back</p><h3 class="card-title ms-title">Recent reviews</h3><div class="recent-list" id="recentReviews">' + recentReviewsHtml() + '</div></section>' +
    '</aside>';

    return '<div class="review-layout">' + reviewCard + side + '</div>';
  }

  function recentMonthReviewsHtml() {
    const all = state.monthReviews || {};
    const items = [];
    for (let i = 0; i < 12; i++) {
      const r = all[MONTH_KEYS[i]];
      if (reviewHasContent(r)) items.push({ i: i, r: r });
    }
    items.sort(function (a, b) { return b.i - a.i; });
    if (!items.length) {
      return '<p class="empty-mini">No monthly reviews yet. Write a few lines for this month and it will appear here.</p>';
    }
    return items.map(function (item) {
      const raw = (item.r.focus || '').trim() || (item.r.well || '').trim() || (item.r.change || '').trim();
      const flat = raw.replace(/\s+/g, ' ');
      const snippet = esc(flat.slice(0, 110)) + (flat.length > 110 ? '…' : '');
      return '<button type="button" class="recent-item' + (item.i === ui.monthReviewIdx ? ' active' : '') + '" data-action="open-review-month" data-idx="' + item.i + '">' +
        '<span class="recent-item-head"><span class="recent-item-title">' + MONTHS[item.i] + '</span><span class="recent-item-range">' + YEAR + '</span></span>' +
        '<p class="recent-item-snippet">' + snippet + '</p>' +
      '</button>';
    }).join('');
  }

  let monthReviewSavedTimer = null;
  function markMonthReviewSaved() {
    const hint = document.getElementById('monthReviewSaveHint');
    if (!hint) return;
    hint.textContent = 'Saving…';
    hint.classList.add('saving');
    if (monthReviewSavedTimer) clearTimeout(monthReviewSavedTimer);
    monthReviewSavedTimer = setTimeout(function () {
      const h = document.getElementById('monthReviewSaveHint');
      if (h) { h.textContent = 'Saved in this browser'; h.classList.remove('saving'); }
    }, 450);
  }
  function updateMonthReviewSidebar() {
    const count = monthReviewCount();
    const c = document.getElementById('monthReviewProgressCount');
    if (c) c.textContent = count + ' / 12';
    const f = document.getElementById('monthReviewProgressFill');
    if (f) f.style.width = Math.round((count / 12) * 100) + '%';
    const list = document.getElementById('recentMonthReviews');
    if (list) list.innerHTML = recentMonthReviewsHtml();
  }

  function renderMonthReview() {
    const idx = clamp(Math.round(ui.monthReviewIdx), 0, 11);
    ui.monthReviewIdx = idx;
    const monthKey = MONTH_KEYS[idx];
    const days = monthDays(idx);
    const first = days[0];
    const last = days[days.length - 1];
    const today = todayKey();
    const editable = first <= today || state.settings.planning;
    const status = today < first ? 'Upcoming' : (today > last ? 'Past month' : 'This month');
    const statusCls = status === 'This month' ? 'chip-today' : 'chip-neutral';
    const all = state.monthReviews || {};
    const rec = all[monthKey] || { well: '', change: '', focus: '' };
    const ms = monthStats(idx, today);
    const weeks = weeksInMonth(idx);

    const tiles = weeks.map(function (wi) {
      const wDays = weekDays(wi).filter(function (k) { return k >= first && k <= last; });
      let possible = 0, done = 0;
      wDays.forEach(function (k) {
        const ds = dayStat(k);
        possible += ds.total;
        done += ds.doneCount;
      });
      let cls = 'week-day';
      if (done > 0) cls += ' l' + Math.min(4, Math.ceil((done / Math.max(1, possible)) * 4));
      else if (wDays.some(function (k) { return k > today; })) cls += ' future';
      if (wDays.indexOf(today) >= 0) cls += ' today';
      return '<div class="' + cls + '"><span class="wd-label">Week</span><span class="wd-num">' + (wi + 1) + '</span><span class="wd-frac">' + (done > 0 ? done + '/' + possible : '') + '</span></div>';
    }).join('');

    const monthChips = '<div class="week-chips">' +
      '<span class="week-chip"><strong>' + ms.done + '</strong> of ' + ms.possible + ' habits</span>' +
      '<span class="week-chip"><strong>' + ms.perfect + '</strong> ' + (ms.perfect === 1 ? 'perfect day' : 'perfect days') + '</span>' +
      '<span class="week-chip"><strong>' + ms.notes + '</strong> ' + (ms.notes === 1 ? 'note' : 'notes') + '</span>' +
    '</div>';

    const monthOptions = MONTHS.map(function (name, i) {
      return '<option value="' + i + '"' + (i === idx ? ' selected' : '') + '>' + name + ' ' + YEAR + '</option>';
    }).join('');

    const dis = editable ? '' : ' disabled';
    const lockBox = editable ? '' : '<div class="review-lock">' + icon('lock', 18) + '<div class="lock-text"><strong>This month is still ahead.</strong>You can write the review when the month begins.</div><button type="button" class="btn btn-secondary btn-sm" data-action="toggle-planning">Turn on planning mode</button></div>';

    const reviewCard = '<section class="card review-card" aria-labelledby="reviewMonthTitle">' +
      '<div class="review-nav">' +
        '<button type="button" class="icon-btn" data-action="month-review-prev" aria-label="Previous month"' + (idx === 0 ? ' disabled' : '') + '>' + icon('chevronLeft', 20) + '</button>' +
        '<div class="review-title-block"><p class="eyebrow">Month ' + (idx + 1) + ' of 12</p><h2 class="review-week-title" id="reviewMonthTitle">' + MONTHS[idx] + '</h2><p class="review-range">' + fmtRange(first, last) + '</p></div>' +
        '<button type="button" class="icon-btn" data-action="month-review-next" aria-label="Next month"' + (idx === 11 ? ' disabled' : '') + '>' + icon('chevronRight', 20) + '</button>' +
      '</div>' +
      '<div class="review-subnav"><span class="chip ' + statusCls + '">' + status + '</span>' +
        '<label class="week-select"><span>Jump to month</span><select id="monthReviewSelect" aria-label="Jump to month">' + monthOptions + '</select></label>' +
      '</div>' +
      lockBox +
      '<div class="week-glance">' +
        '<div class="week-strip" style="grid-template-columns:repeat(auto-fit, minmax(58px, 1fr))">' + tiles + '</div>' +
        monthChips +
      '</div>' +
      '<div class="review-form">' +
        '<div class="review-field"><label for="monthRevWell"><span class="rev-num">01</span>What went well this month?</label><textarea id="monthRevWell" class="textarea" data-month-review-field="well" rows="3" maxlength="2000" placeholder="Small wins, kind moments, things that worked…"' + dis + '>' + esc(rec.well || '') + '</textarea></div>' +
        '<div class="review-field"><label for="monthRevChange"><span class="rev-num">02</span>What would I change?</label><textarea id="monthRevChange" class="textarea" data-month-review-field="change" rows="3" maxlength="2000" placeholder="What got in the way? What would make next month easier?"' + dis + '>' + esc(rec.change || '') + '</textarea></div>' +
        '<div class="review-field"><label for="monthRevFocus"><span class="rev-num">03</span>Focus for next month</label><textarea id="monthRevFocus" class="textarea" data-month-review-field="focus" rows="2" maxlength="2000" placeholder="One or two things that matter most."' + dis + '>' + esc(rec.focus || '') + '</textarea></div>' +
        '<div class="review-foot"><span class="save-hint" id="monthReviewSaveHint">' + (editable ? 'Saved automatically in this browser' : 'Open when the month begins') + '</span></div>' +
      '</div>' +
    '</section>';

    const count = monthReviewCount();
    const side = '<aside class="review-side">' +
      '<section class="card"><p class="eyebrow">Review habit</p><div class="rp-big"><span id="monthReviewProgressCount">' + count + ' / 12</span></div><p class="rp-caption">months have a few lines of reflection.</p><div class="progress-bar" aria-hidden="true"><span class="progress-fill" id="monthReviewProgressFill" style="width:' + Math.round((count / 12) * 100) + '%"></span></div></section>' +
      '<section class="card"><p class="eyebrow">Look back</p><h3 class="card-title ms-title">Recent monthly reviews</h3><div class="recent-list" id="recentMonthReviews">' + recentMonthReviewsHtml() + '</div></section>' +
    '</aside>';

    return '<div class="review-layout">' + reviewCard + side + '</div>';
  }

  function reviewModeToggle() {
    const mode = ui.reviewMode === 'month' ? 'month' : 'week';
    return '<div class="segmented review-mode" role="group" aria-label="Review type">' +
      '<button type="button" class="seg-btn' + (mode === 'week' ? ' active' : '') + '" data-action="review-mode" data-mode="week" aria-pressed="' + (mode === 'week') + '">' + icon('check', 16) + 'Weekly</button>' +
      '<button type="button" class="seg-btn' + (mode === 'month' ? ' active' : '') + '" data-action="review-mode" data-mode="month" aria-pressed="' + (mode === 'month') + '">' + icon('calendar', 16) + 'Monthly</button>' +
    '</div>';
  }

  function renderReview() {
    const mode = ui.reviewMode === 'month' ? 'month' : 'week';
    const head = '<section class="page-head"><div><p class="eyebrow">' + (mode === 'month' ? 'Monthly review' : 'Weekly review') + '</p><h2 class="page-title">' + (mode === 'month' ? 'A wider look back' : 'A quiet look back') + '</h2><p class="page-sub">' + (mode === 'month' ? 'A few minutes at the end of each month to see the bigger picture and choose what comes next. Your words save as you type.' : 'A few minutes each week to notice what worked and choose what comes next. Your words save as you type.') + '</p></div>' + reviewModeToggle() + '</section>';
    return head + (mode === 'month' ? renderMonthReview() : renderWeekReview());
  }

  /* ============================== Settings ============================== */

  function renderSettings() {
    const theme = state.settings.theme;
    const planning = state.settings.planning;
    const dayCount = Object.keys(state.days).length;
    const reviews = reviewCount();
    const monthReviews = monthReviewCount();
    const themeButton = function (id, label, iconName) {
      return '<button type="button" class="seg-btn' + (theme === id ? ' active' : '') + '" data-action="set-theme" data-theme-choice="' + id + '" aria-pressed="' + (theme === id) + '">' + icon(iconName, 16) + label + '</button>';
    };

    const appearanceCard = '<section class="card" aria-labelledby="setAppearance">' +
      '<p class="eyebrow">Appearance</p><h2 class="setting-title" id="setAppearance">How it looks</h2>' +
      '<p class="setting-text">Use the warm paper look, the deep green night look, or follow your device.</p>' +
      '<div class="segmented" role="group" aria-label="Theme">' +
        themeButton('auto', 'Auto', 'monitor') +
        themeButton('light', 'Light', 'sun') +
        themeButton('dark', 'Dark', 'moon') +
      '</div>' +
    '</section>';

    const planningCard = '<section class="card" aria-labelledby="setPlanning">' +
      '<p class="eyebrow">Planning</p><h2 class="setting-title" id="setPlanning">Open future days</h2>' +
      '<p class="setting-text">Future days stay locked until they arrive. Planning mode lets you fill them ahead, including weekly reviews. Use it to plan, backfill, or test the app.</p>' +
      '<div class="switch-row"><div><div class="switch-row-label">Planning mode</div><div class="switch-row-sub">' + (planning ? 'Future days are open.' : 'Future days are locked.') + '</div></div>' +
        '<button type="button" class="switch' + (planning ? ' on' : '') + '" data-action="toggle-planning" role="switch" aria-checked="' + planning + '" aria-label="Planning mode"><span></span></button>' +
      '</div>' +
    '</section>';

    const backupMeta = state.settings.lastBackupAt
      ? 'Last backup: ' + esc(fmtDateTime(state.settings.lastBackupAt))
      : 'No backup saved yet. It takes one click.';
    const backupCard = '<section class="card span-2" aria-labelledby="setBackup">' +
      '<p class="eyebrow">Backup</p><h2 class="setting-title" id="setBackup">Keep your year safe</h2>' +
      '<p class="setting-text">Your data lives in this browser only. Save a backup file from time to time. Load it here to restore everything on this or another computer.</p>' +
      (!storageOK ? '<p class="storage-warning">This browser is blocking storage. Changes may be lost when you close the tab. Save a backup before you leave.</p>' : '') +
      '<div class="backup-row"><div class="btn-row">' +
        '<button type="button" class="btn btn-primary" data-action="export-backup">' + icon('download', 18) + 'Save backup file</button>' +
        '<button type="button" class="btn btn-secondary" data-action="import-backup">' + icon('upload', 18) + 'Load backup file</button>' +
      '</div></div>' +
      '<p class="backup-meta">' + backupMeta + ' · A backup holds your habits, days, notes, goals, and reviews.</p>' +
    '</section>';

    let installHead, installBody;
    if (isStandalone()) {
      installHead = '<span class="chip chip-done">Installed</span>';
      installBody = '<p class="install-text">You are using the installed app. It opens in its own window and works offline.</p>';
    } else if (deferredInstallPrompt) {
      installHead = '<span class="chip chip-neutral">Ready to install</span>';
      installBody = '<p class="install-text">Add the Ledger to your apps or home screen. It opens in its own window and works without internet.</p><button type="button" class="btn btn-primary install-ready" data-action="install-app">' + icon('install', 18) + 'Install app</button>';
    } else if (location.protocol === 'file:') {
      installHead = '<span class="chip chip-neutral">Opened as a file</span>';
      installBody = '<p class="install-text">The app works offline from this file. To install it as an app, open the web version. Then choose <strong>Install app</strong>. No Python is needed.</p><a class="btn btn-primary install-ready" href="' + WEB_APP_URL + '" target="_blank" rel="noopener">' + icon('install', 18) + 'Open web app</a>';
    } else {
      installHead = '<span class="chip chip-neutral">From the browser menu</span>';
      installBody = '<p class="install-text">Use your browser menu: choose <strong>Install app</strong> in Chrome or Edge, or <strong>Add to Home Screen</strong> in Safari on iPhone or iPad. If the option is missing, open the app in Chrome, Edge, or Safari.</p>';
    }
    const installCard = '<section class="card" aria-labelledby="setInstall">' +
      '<p class="eyebrow">Offline app</p><h2 class="setting-title" id="setInstall">Install as an app</h2>' +
      '<div>' + installHead + '</div>' + installBody +
    '</section>';

    const dataCard = '<section class="card" aria-labelledby="setData">' +
      '<p class="eyebrow">Your data</p><h2 class="setting-title" id="setData">A fresh start</h2>' +
      '<p class="setting-text">' + state.habits.length + ' ' + (state.habits.length === 1 ? 'habit' : 'habits') + ' · ' + dayCount + ' tracked ' + (dayCount === 1 ? 'day' : 'days') + ' · ' + state.goals.length + ' ' + (state.goals.length === 1 ? 'goal' : 'goals') + ' · ' + reviews + ' weekly ' + (reviews === 1 ? 'review' : 'reviews') + ' · ' + monthReviews + ' monthly ' + (monthReviews === 1 ? 'review' : 'reviews') + '.</p>' +
      '<div class="danger-row"><p>Erasing removes every habit, day, note, goal, weekly review, and monthly review from this browser. It cannot be undone. Backup files you already saved are not touched.</p>' +
        '<button type="button" class="btn btn-danger" data-action="reset-data">' + icon('trash', 16) + 'Erase all data</button>' +
      '</div>' +
    '</section>';

    const head = '<section class="page-head"><div><p class="eyebrow">Settings</p><h2 class="page-title">Make it yours</h2><p class="page-sub">Appearance, planning, backups, and install. Everything is stored on this device.</p></div></section>';

    return head + '<div class="settings-grid">' + appearanceCard + planningCard + backupCard + installCard + dataCard + '</div>';
  }

  /* ============================== Page rendering and tabs ============================== */

  let renderedDay = todayKey();

  function renderPage() {
    let html = '';
    if (ui.tab === 'calendar') html = renderCalendar();
    else if (ui.tab === 'goals') html = renderGoals();
    else if (ui.tab === 'review') html = renderReview();
    else if (ui.tab === 'settings') html = renderSettings();
    else html = renderOverview();
    appEl.dataset.tab = ui.tab;
    appEl.innerHTML = html;
    syncHeader();
    if (ui.tab === 'calendar') scrollActiveMonthChip();
    renderedDay = todayKey();
  }

  function scrollActiveMonthChip() {
    const row = appEl.querySelector('.month-chips');
    if (!row) return;
    const active = row.querySelector('.month-chip.active');
    if (!active) return;
    const target = active.offsetLeft - row.clientWidth / 2 + active.offsetWidth / 2;
    row.scrollLeft = Math.max(0, target);
  }

  function tabFromHash() {
    const h = (location.hash || '').replace(/^#/, '');
    return TAB_IDS.indexOf(h) >= 0 ? h : 'overview';
  }

  function switchTab(tab) {
    if (TAB_IDS.indexOf(tab) < 0) tab = 'overview';
    if (ui.tab === tab) { window.scrollTo(0, 0); return; }
    ui.tab = tab;
    try { history.replaceState(null, '', '#' + tab); } catch (e) {}
    renderPage();
    window.scrollTo(0, 0);
  }

  function openMonthFromOverview(m) {
    ui.calMonth = clamp(m, 0, 11);
    ui.tab = 'calendar';
    try { history.replaceState(null, '', '#calendar'); } catch (e) {}
    renderPage();
    window.scrollTo(0, 0);
  }

  /* ============================== Modals ============================== */

  let lastFocus = null;
  let pendingConfirm = null;
  let modalCtx = { type: null, data: {}, closeOnBackdrop: false, dirty: false };

  function focusModal() {
    const modal = modalRoot.querySelector('.modal');
    if (!modal) return;
    const target = modal.querySelector('[autofocus]') || modal;
    requestAnimationFrame(function () {
      try { target.focus({ preventScroll: true }); } catch (e) {}
    });
  }

  function openModal(html, opts) {
    opts = opts || {};
    lastFocus = document.activeElement;
    modalCtx = { type: opts.type || 'generic', data: opts.data || {}, closeOnBackdrop: opts.closeOnBackdrop === true, dirty: false };
    modalRoot.innerHTML = '<div class="modal-backdrop" data-modal-backdrop><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle" tabindex="-1">' + html + '</div></div>';
    modalRoot.classList.add('open');
    modalRoot.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    focusModal();
  }

  function replaceModal(html) {
    const modal = modalRoot.querySelector('.modal');
    if (!modal) return;
    modal.innerHTML = html;
    focusModal();
  }

  function closeModal() {
    if (!modalRoot.classList.contains('open')) return;
    const ctx = modalCtx;
    const hadFocus = lastFocus;
    modalRoot.classList.remove('open');
    modalRoot.innerHTML = '';
    modalRoot.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    pendingConfirm = null;
    modalCtx = { type: null, data: {}, closeOnBackdrop: false, dirty: false };
    if (ctx.type === 'day' && ctx.data && ctx.data.key) {
      cleanupDay(ctx.data.key);
      if (ctx.dirty) saveState();
    }
    const shouldRender = ctx.dirty;
    if (hadFocus && document.contains(hadFocus)) {
      try { hadFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    if (shouldRender) renderPage();
  }

  function openConfirm(opts) {
    const html = '<div class="modal-head"><div><p class="eyebrow">Please confirm</p><h2 class="modal-title" id="modalTitle">' + esc(opts.title) + '</h2></div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close">' + icon('x', 20) + '</button></div>' +
      '<div class="modal-body"><p class="confirm-text">' + esc(opts.message) + '</p>' +
      '<div class="modal-foot"><span></span><div class="foot-actions"><button type="button" class="btn btn-secondary" data-action="confirm-cancel" autofocus>' + esc(opts.cancelLabel || 'Cancel') + '</button><button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-action="confirm-ok">' + esc(opts.confirmLabel || 'Confirm') + '</button></div></div></div>';
    openModal(html, { type: 'confirm', closeOnBackdrop: true });
    pendingConfirm = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
  }

  function runConfirm() {
    const fn = pendingConfirm;
    pendingConfirm = null;
    closeModal();
    if (fn) {
      try { fn(); }
      catch (e) {
        if (window.console) console.error(e);
        toast('Something went wrong. Please try again.');
      }
    }
  }

  /* ============================== Day helpers and day modal ============================== */

  function ensureDay(key) {
    if (!state.days[key]) state.days[key] = { done: [], mood: '', note: '' };
    return state.days[key];
  }

  function cleanupDay(key) {
    const d = state.days[key];
    if (!d) return;
    const valid = {};
    state.habits.forEach(function (h) { valid[h.id] = true; });
    d.done = Array.from(new Set(Array.isArray(d.done) ? d.done : [])).filter(function (id) { return valid[id]; });
    d.note = typeof d.note === 'string' ? d.note.slice(0, 4000) : '';
    d.mood = MOODS.some(function (m) { return m.id === d.mood; }) ? d.mood : '';
    if (!d.done.length && !d.mood && !d.note.trim()) delete state.days[key];
  }

  function toggleDayHabit(key, id) {
    const d = ensureDay(key);
    const i = d.done.indexOf(id);
    if (i >= 0) d.done.splice(i, 1); else d.done.push(id);
    cleanupDay(key);
    saveState();
  }

  function toggleMood(key, mood) {
    const d = ensureDay(key);
    d.mood = d.mood === mood ? '' : mood;
    cleanupDay(key);
    saveState();
  }

  function syncDayModal(key) {
    const ds = dayStat(key);
    const prog = modalRoot.querySelector('[data-day-progress]');
    if (prog) prog.textContent = progressText(ds);
    const clearBtn = modalRoot.querySelector('[data-action="clear-day"]');
    if (clearBtn) clearBtn.disabled = !ds.hasContent;
  }

  function syncHeatCellNote(key) {
    const cell = appEl.querySelector('.heat-grid [data-date="' + key + '"]');
    if (!cell) return;
    const ds = dayStat(key);
    cell.classList.toggle('noted', !!ds.note);
    const label = dayAria(key);
    cell.setAttribute('aria-label', label);
    cell.title = label;
  }

  function dayModalHtml(key) {
    const today = todayKey();
    const future = key > today;
    const editable = key <= today || state.settings.planning;
    const ds = dayStat(key);
    const rec = state.days[key] || { done: [], mood: '', note: '' };
    const sched = scheduledFor(key);
    const doneSet = {};
    (rec.done || []).forEach(function (id) { doneSet[id] = true; });
    const chip = key === today ? '<span class="chip chip-today">Today</span>' : (future ? '<span class="chip chip-neutral">Upcoming</span>' : '<span class="chip chip-neutral">Past</span>');
    const head = '<div class="modal-head"><div><p class="eyebrow">' + (editable ? (future ? 'Planning a future day' : 'Day details') : 'Upcoming day') + '</p><h2 class="modal-title" id="modalTitle">' + esc(fmtLong(key)) + '</h2><div class="modal-sub">' + chip + '<span data-day-progress>' + esc(progressText(ds)) + '</span></div></div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close" autofocus>' + icon('x', 20) + '</button></div>';

    if (!editable) {
      const preview = sched.length
        ? '<div class="preview-list"><p class="mini-label">Scheduled for this day</p>' + sched.map(function (h) {
            return '<div class="check-row locked"><span class="cbx"></span><span class="habit-emoji" aria-hidden="true">' + esc(h.emoji) + '</span><span class="check-label">' + esc(h.name) + '</span></div>';
          }).join('') + '</div>'
        : '<p class="card-note">No habits are scheduled for this day.</p>';
      return head + '<div class="modal-body"><div class="locked-box">' + icon('lock', 26) + '<h3>This day has not arrived yet</h3><p>It opens on ' + esc(fmtLong(key, { year: false })) + '. Turn on planning mode to fill it ahead.</p><button type="button" class="btn btn-primary" data-action="modal-plan">Turn on planning mode</button></div>' + preview + '</div>';
    }

    const habitHtml = sched.length ? sched.map(function (h) {
      const done = !!doneSet[h.id];
      return '<button type="button" class="check-row' + (done ? ' done' : '') + '" data-action="toggle-day-habit" data-date="' + key + '" data-id="' + esc(h.id) + '" aria-pressed="' + done + '"><span class="cbx">' + CHECK_SVG + '</span><span class="habit-emoji" aria-hidden="true">' + esc(h.emoji) + '</span><span class="check-label">' + esc(h.name) + '</span><span class="check-word">Done</span></button>';
    }).join('') : '<div class="empty-inline"><p>' + (state.habits.length ? 'No habits are scheduled for this day.' : 'You have no habits yet.') + '</p><button type="button" class="btn btn-secondary btn-sm" data-action="new-habit">' + icon('plus', 16) + 'Add a habit</button></div>';

    const moodHtml = MOODS.map(function (m) {
      const on = rec.mood === m.id;
      return '<button type="button" class="mood-btn' + (on ? ' selected' : '') + '" data-action="set-mood" data-date="' + key + '" data-mood="' + m.id + '" aria-pressed="' + on + '"><span class="mood-emoji" aria-hidden="true">' + m.emoji + '</span>' + m.label + '</button>';
    }).join('');

    return head +
      '<div class="modal-body">' +
        '<div class="day-habits">' + habitHtml + '</div>' +
        '<div class="form-row"><span class="mini-label" id="moodLabel">Mood</span><div class="mood-grid" role="group" aria-labelledby="moodLabel">' + moodHtml + '</div></div>' +
        '<div class="form-row"><label class="mini-label" for="dayNote">Note</label><textarea id="dayNote" class="textarea" rows="4" maxlength="4000" placeholder="What happened today? What do you want to remember?">' + esc(rec.note || '') + '</textarea></div>' +
        '<div class="modal-foot"><button type="button" class="btn btn-ghost btn-danger-text" data-action="clear-day" data-date="' + key + '"' + (ds.hasContent ? '' : ' disabled') + '>' + icon('trash', 16) + 'Clear this day</button><button type="button" class="btn btn-primary" data-action="close-modal">Done</button></div>' +
      '</div>';
  }

  function openDayModal(key) {
    if (ALL_DAYS.indexOf(key) < 0) return;
    openModal(dayModalHtml(key), { type: 'day', data: { key: key }, closeOnBackdrop: true });
  }

  function dayModalToggleHabit(btn, key, id) {
    toggleDayHabit(key, id);
    const done = isHabitDone(key, id);
    btn.classList.toggle('done', done);
    btn.setAttribute('aria-pressed', done ? 'true' : 'false');
    modalCtx.dirty = true;
    syncDayModal(key);
  }

  function dayModalSetMood(btn, key, mood) {
    toggleMood(key, mood);
    const selected = !!state.days[key] && state.days[key].mood === mood;
    Array.from(modalRoot.querySelectorAll('.mood-grid .mood-btn')).forEach(function (b) {
      const on = b.dataset.mood === mood && selected;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    modalCtx.dirty = true;
    syncDayModal(key);
  }

  function enablePlanningFromModal() {
    const key = modalCtx && modalCtx.data && modalCtx.data.key;
    if (!key) return;
    state.settings.planning = true;
    saveState();
    renderPage();
    modalCtx.dirty = true;
    replaceModal(dayModalHtml(key));
    toast('Planning mode is on. Future days are open.');
  }

  function openClearDayConfirm(key) {
    const ds = dayStat(key);
    if (!ds.hasContent) return;
    cleanupDay(key);
    saveState();
    renderPage();
    openConfirm({
      title: 'Clear this day?',
      message: 'This removes the habit ticks, mood, and note for ' + fmtLong(key) + '. This cannot be undone.',
      confirmLabel: 'Clear day',
      danger: true,
      onConfirm: function () {
        delete state.days[key];
        saveState();
        renderPage();
        toast('Day cleared.');
      }
    });
  }

  /* ============================== Habit modal ============================== */

  function openHabitModal(id) {
    const habit = id ? habitById(id) : null;
    if (id && !habit) { toast('That habit was not found.'); return; }
    const schedule = habit ? habit.schedule.slice() : [0, 1, 2, 3, 4, 5, 6];
    const emoji = habit ? habit.emoji : '🎯';
    const title = habit ? 'Edit habit' : 'New habit';

    const emojiButtons = EMOJIS.map(function (e) {
      const on = e === emoji;
      return '<button type="button" class="emoji-pick' + (on ? ' selected' : '') + '" data-action="pick-emoji" data-emoji="' + e + '" aria-pressed="' + on + '" aria-label="Icon ' + e + '">' + e + '</button>';
    }).join('');
    const dayButtons = WEEKDAYS_SHORT.map(function (d, i) {
      const on = schedule.indexOf(i) >= 0;
      return '<button type="button" class="day-chip" data-action="toggle-repeat" data-day="' + i + '" aria-pressed="' + on + '">' + d + '</button>';
    }).join('');

    const html = '<div class="modal-head"><div><p class="eyebrow">Habits</p><h2 class="modal-title" id="modalTitle">' + title + '</h2></div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close">' + icon('x', 20) + '</button></div>' +
      '<form id="habitForm" class="modal-body" novalidate data-id="' + (habit ? esc(habit.id) : '') + '">' +
        '<div class="form-row"><label class="mini-label" for="habitName">Habit name</label><input id="habitName" class="input" type="text" maxlength="60" autocomplete="off" placeholder="e.g. Walk after dinner" value="' + esc(habit ? habit.name : '') + '" autofocus></div>' +
        '<div class="form-row"><span class="mini-label">Icon</span><div class="emoji-grid" role="group" aria-label="Pick an icon">' + emojiButtons + '</div><input type="hidden" id="habitEmoji" value="' + esc(emoji) + '"></div>' +
        '<div class="form-row"><span class="mini-label">Repeat on</span><div class="day-chips" role="group" aria-label="Repeat days">' + dayButtons + '</div></div>' +
        '<p class="form-error" id="habitError" hidden></p>' +
        '<div class="modal-foot form-foot">' +
          (habit ? '<button type="button" class="btn btn-ghost btn-danger-text" data-action="delete-habit" data-id="' + esc(habit.id) + '">' + icon('trash', 16) + 'Delete</button>' : '<span></span>') +
          '<div class="foot-actions"><button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + (habit ? 'Save changes' : 'Add habit') + '</button></div>' +
        '</div>' +
      '</form>';
    openModal(html, { type: 'habit' });
  }

  function pickEmoji(btn) {
    const modal = modalRoot.querySelector('.modal');
    if (!modal) return;
    Array.from(modal.querySelectorAll('.emoji-pick')).forEach(function (b) {
      const on = b === btn;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const hidden = modal.querySelector('#habitEmoji');
    if (hidden) hidden.value = btn.dataset.emoji || '🎯';
  }

  function toggleRepeatChip(chip) {
    const pressed = chip.getAttribute('aria-pressed') === 'true';
    chip.setAttribute('aria-pressed', pressed ? 'false' : 'true');
    const err = document.getElementById('habitError');
    if (err) err.hidden = true;
  }

  function openDeleteHabitConfirm(id) {
    const h = habitById(id);
    if (!h) return;
    let usedDays = 0;
    Object.keys(state.days).forEach(function (k) {
      const d = state.days[k];
      if (d && Array.isArray(d.done) && d.done.indexOf(id) >= 0) usedDays++;
    });
    const message = usedDays
      ? '“' + h.name + '” has ' + usedDays + ' ' + (usedDays === 1 ? 'day' : 'days') + ' with a tick. Deleting it removes the habit and those ticks from the year. This cannot be undone.'
      : 'Deleting this habit removes “' + h.name + '” from your tracker. This cannot be undone.';
    openConfirm({
      title: 'Delete “' + h.name + '”?',
      message: message,
      confirmLabel: 'Delete habit',
      danger: true,
      onConfirm: function () {
        state.habits = state.habits.filter(function (x) { return x.id !== id; });
        Object.keys(state.days).forEach(function (k) {
          const d = state.days[k];
          if (d && Array.isArray(d.done)) d.done = d.done.filter(function (x) { return x !== id; });
          cleanupDay(k);
        });
        saveState();
        renderPage();
        toast('Habit deleted.');
      }
    });
  }

  function submitHabitForm(form) {
    const nameEl = form.querySelector('#habitName');
    const name = nameEl.value.trim();
    const emoji = form.querySelector('#habitEmoji').value || '🎯';
    const days = Array.from(form.querySelectorAll('.day-chip[aria-pressed="true"]')).map(function (b) { return Number(b.dataset.day); });
    const errEl = form.querySelector('#habitError');
    errEl.hidden = true;
    if (!name) {
      errEl.textContent = 'Give this habit a name.';
      errEl.hidden = false;
      nameEl.focus();
      return;
    }
    if (!days.length) {
      errEl.textContent = 'Choose at least one day.';
      errEl.hidden = false;
      return;
    }
    days.sort(function (a, b) { return a - b; });
    const id = form.dataset.id;
    if (id) {
      const h = habitById(id);
      if (h) {
        h.name = name.slice(0, 60);
        h.emoji = emoji;
        h.schedule = days;
      }
      toast('Habit updated.');
    } else {
      state.habits.push({ id: uid('h'), name: name.slice(0, 60), emoji: emoji, schedule: days, createdAt: todayKey() });
      toast('Habit added.');
    }
    saveState();
    closeModal();
    renderPage();
  }

  /* ============================== Goal modal ============================== */

  function openGoalModal(id, presetTitle) {
    const goal = id ? state.goals.find(function (g) { return g.id === id; }) : null;
    if (id && !goal) { toast('That goal was not found.'); return; }
    const title = goal ? goal.title : (presetTitle || '');
    const why = goal ? goal.why : '';
    const progress = goal ? goal.progress : 0;

    const html = '<div class="modal-head"><div><p class="eyebrow">2027 goals</p><h2 class="modal-title" id="modalTitle">' + (goal ? 'Edit goal' : 'New goal') + '</h2></div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close">' + icon('x', 20) + '</button></div>' +
      '<form id="goalForm" class="modal-body" novalidate data-id="' + (goal ? esc(goal.id) : '') + '">' +
        '<div class="form-row"><label class="mini-label" for="goalTitle">Goal</label><input id="goalTitle" class="input" type="text" maxlength="100" autocomplete="off" placeholder="e.g. Run a 10K" value="' + esc(title) + '" autofocus></div>' +
        '<div class="form-row"><label class="mini-label" for="goalWhy">Why it matters <span class="optional">(optional)</span></label><textarea id="goalWhy" class="textarea" rows="3" maxlength="2000" placeholder="A sentence to remind yourself why this goal is on the list.">' + esc(why) + '</textarea></div>' +
        '<div class="form-row"><label class="mini-label" for="goalProgress">Progress</label><div class="goal-progress-row" style="margin-top:2px"><span class="goal-pct" id="goalProgressOut">' + progress + '%</span><input id="goalProgress" class="goal-slider" type="range" min="0" max="100" step="1" value="' + progress + '"></div></div>' +
        '<p class="form-error" id="goalError" hidden></p>' +
        '<div class="modal-foot form-foot">' +
          (goal ? '<button type="button" class="btn btn-ghost btn-danger-text" data-action="delete-goal" data-id="' + esc(goal.id) + '">' + icon('trash', 16) + 'Delete</button>' : '<span></span>') +
          '<div class="foot-actions"><button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + (goal ? 'Save changes' : 'Add goal') + '</button></div>' +
        '</div>' +
      '</form>';
    openModal(html, { type: 'goal' });
  }

  function applyGoalToCard(goal) {
    const cards = Array.from(appEl.querySelectorAll('.goal-card'));
    const card = cards.find(function (c) { return c.dataset.goalCard === goal.id; });
    if (!card) return;
    const st = goalStatus(goal.progress);
    const pct = card.querySelector('.goal-pct');
    if (pct) pct.textContent = goal.progress + '%';
    const fill = card.querySelector('.goal-fill');
    if (fill) fill.style.width = goal.progress + '%';
    const chip = card.querySelector('.goal-status');
    if (chip) { chip.className = 'chip ' + st.cls + ' goal-status'; chip.textContent = st.label; }
  }

  function updateGoalSummaryDom() {
    const goals = state.goals;
    if (!goals.length) return;
    const avg = Math.round(goals.reduce(function (sum, g) { return sum + g.progress; }, 0) / goals.length);
    const done = goals.filter(function (g) { return g.progress >= 100; }).length;
    const fill = document.getElementById('goalSummaryFill');
    if (fill) fill.style.width = avg + '%';
    const avgEl = document.getElementById('goalSummaryAvg');
    if (avgEl) avgEl.textContent = avg + '%';
    const text = document.getElementById('goalSummaryText');
    if (text) text.innerHTML = '<strong>' + done + '</strong> of ' + goals.length + ' complete <span>· 2027 goals</span>';
  }

  function openDeleteGoalConfirm(id) {
    const goal = state.goals.find(function (g) { return g.id === id; });
    if (!goal) return;
    openConfirm({
      title: 'Delete this goal?',
      message: '“' + goal.title + '” and its progress will be removed. This cannot be undone.',
      confirmLabel: 'Delete goal',
      danger: true,
      onConfirm: function () {
        state.goals = state.goals.filter(function (g) { return g.id !== id; });
        saveState();
        renderPage();
        toast('Goal deleted.');
      }
    });
  }

  function submitGoalForm(form) {
    const titleEl = form.querySelector('#goalTitle');
    const title = titleEl.value.trim();
    const why = form.querySelector('#goalWhy').value.trim().slice(0, 2000);
    const progress = clamp(Math.round(Number(form.querySelector('#goalProgress').value) || 0), 0, 100);
    const errEl = form.querySelector('#goalError');
    errEl.hidden = true;
    if (!title) {
      errEl.textContent = 'Give this goal a short title.';
      errEl.hidden = false;
      titleEl.focus();
      return;
    }
    const id = form.dataset.id;
    if (id) {
      const g = state.goals.find(function (x) { return x.id === id; });
      if (g) {
        g.title = title.slice(0, 100);
        g.why = why;
        g.progress = progress;
        g.updatedAt = new Date().toISOString();
      }
      toast('Goal updated.');
    } else {
      state.goals.push({ id: uid('g'), title: title.slice(0, 100), why: why, progress: progress, updatedAt: new Date().toISOString() });
      toast('Goal added.');
    }
    saveState();
    closeModal();
    renderPage();
  }

  /* ============================== Theme, planning, backup, install ============================== */

  function setTheme(pref) {
    if (['auto', 'light', 'dark'].indexOf(pref) < 0) return;
    state.settings.theme = pref;
    saveState();
    applyTheme();
    if (ui.tab === 'settings') renderPage();
  }

  function toggleTheme() {
    state.settings.theme = effectiveTheme() === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
    if (ui.tab === 'settings') renderPage();
  }

  function togglePlanning() {
    state.settings.planning = !state.settings.planning;
    saveState();
    if (['overview', 'calendar', 'review', 'settings'].indexOf(ui.tab) >= 0) renderPage();
    toast(state.settings.planning ? 'Planning mode is on. Future days are open.' : 'Planning mode is off. Future days are locked.');
  }

  function setReviewField(week, field, value) {
    const val = String(value).slice(0, 2000);
    const old = state.reviews[week] || { well: '', change: '', focus: '' };
    const r = { well: old.well || '', change: old.change || '', focus: old.focus || '' };
    r[field] = val;
    if (!r.well.trim() && !r.change.trim() && !r.focus.trim()) delete state.reviews[week];
    else state.reviews[week] = r;
  }

  function setMonthReviewField(month, field, value) {
    const val = String(value).slice(0, 2000);
    const all = state.monthReviews || (state.monthReviews = {});
    const old = all[month] || { well: '', change: '', focus: '' };
    const r = { well: old.well || '', change: old.change || '', focus: old.focus || '' };
    r[field] = val;
    if (!r.well.trim() && !r.change.trim() && !r.focus.trim()) delete all[month];
    else all[month] = r;
  }

  function exportBackup() {
    const payload = { app: 'The 2027 Ledger', version: 1, exportedAt: new Date().toISOString(), data: state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '2027-ledger-backup-' + todayKey() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    state.settings.lastBackupAt = new Date().toISOString();
    saveState();
    if (ui.tab === 'settings') renderPage();
    toast('Backup file saved.');
  }

  function looksLikeBackup(raw) {
    return !!(raw && typeof raw === 'object' && Array.isArray(raw.habits) && raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days));
  }

  function handleImportFile(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast('That file is too large to be a backup.'); return; }
    const reader = new FileReader();
    reader.onerror = function () { toast('Could not read that file. Please try again.'); };
    reader.onload = function () {
      let parsed;
      try { parsed = JSON.parse(String(reader.result)); }
      catch (e) { toast('That file is not a valid backup.'); return; }
      const raw = parsed && typeof parsed === 'object' && parsed.data ? parsed.data : parsed;
      if (!looksLikeBackup(raw)) { toast('That file is not a 2027 Ledger backup.'); return; }
      const next = normalizeState(raw);
      const dayCount = Object.keys(next.days).length;
      const revCount = Object.keys(next.reviews).length;
      const monthRevCount = Object.keys(next.monthReviews || {}).length;
      const message = 'This backup has ' + plural(next.habits.length, 'habit', 'habits') + ', ' + plural(dayCount, 'tracked day', 'tracked days') + ', ' + plural(next.goals.length, 'goal', 'goals') + ', ' + plural(revCount, 'weekly review', 'weekly reviews') + ', and ' + plural(monthRevCount, 'monthly review', 'monthly reviews') + '. Loading it replaces all current data in this browser.';
      openConfirm({
        title: 'Load this backup?',
        message: message,
        confirmLabel: 'Load backup',
        onConfirm: function () {
          state = next;
          ui.calMonth = defaultCalMonth();
          ui.reviewIdx = defaultReviewIdx();
          ui.monthReviewIdx = defaultMonthReviewIdx();
          saveState();
          applyTheme();
          renderPage();
          toast('Backup loaded.');
        }
      });
    };
    reader.readAsText(file);
  }

  function openResetConfirm() {
    openConfirm({
      title: 'Erase all data?',
      message: 'This removes every habit, day, note, goal, weekly review, and monthly review from this browser. It cannot be undone. Backup files you already saved are not touched.',
      confirmLabel: 'Erase everything',
      danger: true,
      onConfirm: function () {
        const keepTheme = state.settings.theme;
        state = defaultState();
        state.settings.theme = keepTheme;
        ui.calMonth = defaultCalMonth();
        ui.reviewIdx = defaultReviewIdx();
        ui.monthReviewIdx = defaultMonthReviewIdx();
        ui.tab = 'overview';
        try { history.replaceState(null, '', '#overview'); } catch (e) {}
        saveState();
        applyTheme();
        renderPage();
        window.scrollTo(0, 0);
        toast('All data erased. You have a fresh start.');
      }
    });
  }

  function installApp() {
    if (!deferredInstallPrompt) {
      toast(location.protocol === 'file:' ? 'Installing needs the start script. See Settings for the steps.' : 'Use your browser menu to install: Install app, or Add to Home Screen.');
      return;
    }
    const ev = deferredInstallPrompt;
    deferredInstallPrompt = null;
    syncHeader();
    try {
      ev.prompt();
      Promise.resolve(ev.userChoice).then(function (choice) {
        if (choice && choice.outcome === 'accepted') toast('Installing the app…');
        else toast('Install canceled. You can try again from Settings.');
      });
    } catch (e) {
      toast('The install prompt did not open. Use your browser menu instead.');
    }
    if (ui.tab === 'settings') renderPage();
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    try {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    } catch (e) {}
  }

  /* ============================== Events ============================== */

  document.addEventListener('click', function (e) {
    const el = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el || el.disabled) return;
    const action = el.dataset.action;

    switch (action) {
      case 'tab':
        switchTab(el.dataset.tab);
        break;
      case 'open-day':
        openDayModal(el.dataset.date);
        break;
      case 'toggle-day-habit': {
        const key = el.dataset.date, id = el.dataset.id;
        if (modalCtx.type === 'day' && modalRoot.contains(el)) dayModalToggleHabit(el, key, id);
        else { toggleDayHabit(key, id); renderPage(); }
        break;
      }
      case 'set-mood': {
        const key = el.dataset.date, mood = el.dataset.mood;
        if (modalCtx.type === 'day' && modalRoot.contains(el)) dayModalSetMood(el, key, mood);
        else { toggleMood(key, mood); renderPage(); }
        break;
      }
      case 'clear-day':
        openClearDayConfirm(el.dataset.date);
        break;
      case 'modal-plan':
        enablePlanningFromModal();
        break;
      case 'close-modal':
      case 'confirm-cancel':
        closeModal();
        break;
      case 'confirm-ok':
        runConfirm();
        break;
      case 'new-habit':
        openHabitModal(null);
        break;
      case 'edit-habit':
        openHabitModal(el.dataset.id);
        break;
      case 'pick-emoji':
        pickEmoji(el);
        break;
      case 'toggle-repeat':
        toggleRepeatChip(el);
        break;
      case 'delete-habit':
        openDeleteHabitConfirm(el.dataset.id);
        break;
      case 'new-goal':
        openGoalModal(null, el.dataset.title || '');
        break;
      case 'edit-goal':
        openGoalModal(el.dataset.id);
        break;
      case 'delete-goal':
        openDeleteGoalConfirm(el.dataset.id);
        break;
      case 'cal-prev':
        ui.calMonth = Math.max(0, ui.calMonth - 1);
        renderPage();
        break;
      case 'cal-next':
        ui.calMonth = Math.min(11, ui.calMonth + 1);
        renderPage();
        break;
      case 'cal-month':
        ui.calMonth = clamp(Math.round(Number(el.dataset.month) || 0), 0, 11);
        renderPage();
        break;
      case 'cal-current': {
        const t = todayKey();
        if (t >= YEAR_START_KEY && t <= YEAR_END_KEY) { ui.calMonth = dateFromKey(t).getMonth(); renderPage(); }
        break;
      }
      case 'open-month':
        openMonthFromOverview(Number(el.dataset.month));
        break;
      case 'review-prev':
        ui.reviewIdx = Math.max(0, ui.reviewIdx - 1);
        renderPage();
        break;
      case 'review-next':
        ui.reviewIdx = Math.min(52, ui.reviewIdx + 1);
        renderPage();
        break;
      case 'open-review-week':
        ui.reviewIdx = clamp(Math.round(Number(el.dataset.idx) || 0), 0, 52);
        renderPage();
        window.scrollTo(0, 0);
        break;
      case 'review-mode':
        ui.reviewMode = el.dataset.mode === 'month' ? 'month' : 'week';
        renderPage();
        break;
      case 'month-review-prev':
        ui.monthReviewIdx = Math.max(0, ui.monthReviewIdx - 1);
        renderPage();
        break;
      case 'month-review-next':
        ui.monthReviewIdx = Math.min(11, ui.monthReviewIdx + 1);
        renderPage();
        break;
      case 'open-review-month':
        ui.monthReviewIdx = clamp(Math.round(Number(el.dataset.idx) || 0), 0, 11);
        renderPage();
        window.scrollTo(0, 0);
        break;
      case 'set-theme':
        setTheme(el.dataset.themeChoice);
        break;
      case 'theme-toggle':
        toggleTheme();
        break;
      case 'toggle-planning':
        togglePlanning();
        break;
      case 'export-backup':
        exportBackup();
        break;
      case 'import-backup':
        if (importFile) importFile.click();
        break;
      case 'install-app':
        installApp();
        break;
      case 'reset-data':
        openResetConfirm();
        break;
      default:
        break;
    }
  });

  document.addEventListener('input', function (e) {
    const t = e.target;
    if (!t) return;

    if (t.id === 'todayNote') {
      const key = t.dataset.date;
      if (!key) return;
      const val = t.value.slice(0, 4000);
      const d = state.days[key];
      if (val.trim() || (d && (d.done.length || d.mood))) ensureDay(key).note = val;
      else if (d) d.note = '';
      cleanupDay(key);
      saveState();
      syncHeatCellNote(key);
      return;
    }

    if (t.id === 'dayNote') {
      const key = modalCtx && modalCtx.data && modalCtx.data.key;
      if (!key) return;
      ensureDay(key).note = t.value.slice(0, 4000);
      saveState();
      modalCtx.dirty = true;
      syncDayModal(key);
      return;
    }

    if (t.dataset && t.dataset.reviewField) {
      const idx = clamp(Math.round(ui.reviewIdx), 0, 52);
      const week = WEEK_STARTS[idx];
      if (!week) return;
      setReviewField(week, t.dataset.reviewField, t.value);
      saveState();
      markReviewSaved();
      updateReviewSidebar();
      return;
    }

    if (t.dataset && t.dataset.monthReviewField) {
      const idx = clamp(Math.round(ui.monthReviewIdx), 0, 11);
      const month = MONTH_KEYS[idx];
      if (!month) return;
      setMonthReviewField(month, t.dataset.monthReviewField, t.value);
      saveState();
      markMonthReviewSaved();
      updateMonthReviewSidebar();
      return;
    }

    if (t.classList && t.classList.contains('goal-slider') && t.dataset.goalId) {
      const goal = state.goals.find(function (g) { return g.id === t.dataset.goalId; });
      if (!goal) return;
      goal.progress = clamp(Math.round(Number(t.value) || 0), 0, 100);
      goal.updatedAt = new Date().toISOString();
      applyGoalToCard(goal);
      updateGoalSummaryDom();
      saveState();
      return;
    }

    if (t.id === 'goalProgress') {
      const out = document.getElementById('goalProgressOut');
      if (out) out.textContent = t.value + '%';
    }
  });

  document.addEventListener('change', function (e) {
    const t = e.target;
    if (t && t.id === 'reviewWeekSelect') {
      ui.reviewIdx = clamp(Math.round(Number(t.value) || 0), 0, 52);
      renderPage();
    }
    if (t && t.id === 'monthReviewSelect') {
      ui.monthReviewIdx = clamp(Math.round(Number(t.value) || 0), 0, 11);
      renderPage();
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id === 'habitForm') {
      e.preventDefault();
      submitHabitForm(e.target);
    } else if (e.target.id === 'goalForm') {
      e.preventDefault();
      submitGoalForm(e.target);
    }
  });

  modalRoot.addEventListener('click', function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-modal-backdrop') && modalCtx.closeOnBackdrop) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (!modalRoot.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    const modal = modalRoot.querySelector('.modal');
    if (!modal) return;
    const focusable = Array.from(modal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (el) { return el.offsetParent !== null; });
    if (!focusable.length) { e.preventDefault(); modal.focus(); return; }
    const first = focusable[0], last = focusable[focusable.length - 1], active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || active === modal || !modal.contains(active)) { e.preventDefault(); last.focus(); }
    } else if (active === last || active === modal || !modal.contains(active)) {
      e.preventDefault(); first.focus();
    }
  });

  if (importFile) {
    importFile.addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (file) handleImportFile(file);
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    syncHeader();
    if (ui.tab === 'settings') renderPage();
  });

  window.addEventListener('appinstalled', function () {
    deferredInstallPrompt = null;
    syncHeader();
    if (ui.tab === 'settings') renderPage();
    toast('The app is installed on this device.');
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSchemeChange = function () {
      if (state.settings.theme === 'auto') {
        applyTheme();
        if (ui.tab === 'settings') renderPage();
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
    else if (mq.addListener) mq.addListener(onSchemeChange);
  }

  function refreshIfNewDay() {
    if (todayKey() !== renderedDay) renderPage();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') refreshIfNewDay();
  });
  window.addEventListener('focus', refreshIfNewDay);

  /* ============================== Start ============================== */

  function init() {
    ui.tab = tabFromHash();
    applyTheme();
    renderPage();
    registerServiceWorker();
  }

  init();
})();
