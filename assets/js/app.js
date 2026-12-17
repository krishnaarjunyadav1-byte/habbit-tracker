/* 100% Challenge: app logic (state, challenge engine, UI) */
    /* ==========================================================================
       1. CONSTANTS, QUOTES & DEFAULT DATA
       ========================================================================== */
    const STORAGE_KEY = 'challenge100_v1';

    const MOTIVATIONAL_QUOTES = [
      "100% every day. Zero excuses, zero negotiate-with-yourself days.",
      "Discipline is choosing between what you want now and what you want most.",
      "You don't rise to the level of your goals; you fall to the level of your systems.",
      "One missed day breaks the chain. Protect today's 100%.",
      "Small daily improvements over 365 days create an unrecognizable you.",
      "Win the morning, lock the afternoon, submit your resume at night.",
      "Consistency beats intensity when intensity takes days off.",
      "Don’t think about giving up.",
      "Remember why you started.",
      "Your biggest competition is the voice telling you that you can’t."
    ];

    const DEFAULT_CATEGORIES = [
      { id: 'cat_voice', name: 'Voice', icon: '🎙️', order: 0 },
      { id: 'cat_face', name: 'Face', icon: '🧊', order: 1 },
      { id: 'cat_body', name: 'Body', icon: '💪', order: 2 },
      { id: 'cat_bodylang', name: 'Body Language', icon: '🚶', order: 3 },
      { id: 'cat_comm', name: 'Communication', icon: '🗣️', order: 4 },
      { id: 'cat_prog', name: 'Programming', icon: '💻', order: 5 },
      { id: 'cat_skills', name: 'Skills', icon: '🎸', order: 6 },
      { id: 'cat_routine', name: 'Routine', icon: '🗓️', order: 7 }
    ];

    /* ------------------------------------------------------------------
       WEEKLY TIMETABLE (Mon-Fri college days, Saturday skill day, Sunday recovery day)
       Day numbers: 0 = Sunday ... 6 = Saturday
       ------------------------------------------------------------------ */
    const TT_PROG_TOPIC = { 1: 'Python', 2: 'JavaScript', 3: 'Python', 4: 'HTML + CSS', 5: 'JavaScript' };
    const TT_FACE_ROT = { 1: 'Multani Mitti', 2: 'Scrub', 3: 'Multani Mitti', 4: 'Scrub', 5: 'Multani Mitti', 6: 'Scrub', 0: 'Rest day' };

    function buildTimetableTasks(todayStr) {
      const out = [];
      const add = (name, categoryId, time, days, hasMinutes) => out.push({
        name, categoryId, reminderTime: time, repeat: 'weekdays', days, hasMinutes: !!hasMinutes
      });
      const WD = [1, 2, 3, 4, 5], SAT = [6], SUN = [0], ALL = [0, 1, 2, 3, 4, 5, 6];

      // ---- Common morning start (every day) ----
      add('Wake up + drink water', 'cat_routine', '05:00', ALL);
      add('Voice practice (siren, lip trills, palate yawns)', 'cat_voice', '05:10', ALL);
      add('Book reading: 2 pages', 'cat_voice', '05:25', ALL);

      // ---- Workout ----
      add('Workout / Calisthenics', 'cat_body', '05:45', [1, 2, 3, 4, 5, 6], true);
      add('Light workout / stretching', 'cat_body', '05:45', SUN, true);

      // ---- Face care rotation (per day, so each day shows the right product) ----
      [1, 2, 3, 4, 5].forEach(d => add('Face care: ' + TT_FACE_ROT[d] + ' + ice water + face exercises', 'cat_face', '06:30', [d]));
      add('Face care: Scrub + ice water + face exercises', 'cat_face', '06:30', SAT);
      add('Face care: Rest day (ice water wash only)', 'cat_face', '06:15', SUN);

      // ---- Bath, grooming, breakfast ----
      add('Bath + grooming + hair (coconut oil)', 'cat_face', '06:45', WD);
      add('Bath + grooming + hair (coconut oil)', 'cat_face', '07:00', SAT);
      add('Bath + grooming + hair (coconut oil)', 'cat_face', '06:30', SUN);
      add('Breakfast', 'cat_body', '07:15', WD.concat(SAT));
      add('Breakfast', 'cat_body', '07:00', SUN);

      // ---- College days (Mon-Fri) ----
      WD.forEach(d => add('Programming revision: ' + TT_PROG_TOPIC[d], 'cat_prog', '07:45', [d]));
      add('Get ready + leave for college', 'cat_routine', '08:15', WD);
      add('Walk posture + eye contact on the way', 'cat_bodylang', '08:30', WD);
      add('College', 'cat_routine', '09:00', WD);
      add('Snack + 30 min rest', 'cat_routine', '17:00', WD);
      WD.forEach(d => add('Programming: ' + TT_PROG_TOPIC[d], 'cat_prog', '19:00', [d]));
      add('Dinner', 'cat_body', '20:00', ALL);
      add('Mirror / camera speaking', 'cat_comm', '20:30', WD);
      add('Communication app', 'cat_comm', '20:50', WD);
      add('Daily review', 'cat_routine', '21:15', WD);

      // ---- Saturday: Skill + Social day ----
      add('Programming + Project', 'cat_prog', '08:00', SAT);
      add('Guitar', 'cat_skills', '10:00', SAT.concat(SUN), true);
      add('Lunch + rest', 'cat_body', '13:00', SAT.concat(SUN));
      add('Programming / Project', 'cat_prog', '14:00', SAT);
      add('Park + communication practice', 'cat_comm', '16:30', SAT);
      add('Mirror / camera speaking', 'cat_comm', '18:00', SAT);
      add('Guitar (evening)', 'cat_skills', '18:30', SAT, true);
      add('Weekly review', 'cat_routine', '21:00', SAT);

      // ---- Sunday: Recovery + Improvement day ----
      add('Programming revision', 'cat_prog', '08:00', SUN);
      add('Project work', 'cat_prog', '14:00', SUN);
      add('Park + communication practice', 'cat_comm', '16:00', SUN);
      add('Guitar (evening)', 'cat_skills', '18:00', SUN, true);
      add('Mirror / camera speaking', 'cat_comm', '19:00', SUN);
      add("Next week's planning", 'cat_routine', '21:00', SUN);

      // ---- Sleep (every day) ----
      add('Sleep (10:00 PM)', 'cat_routine', '22:00', ALL);

      out.sort((a, b) => a.reminderTime.localeCompare(b.reminderTime));
      return out.map((t, idx) => ({ ...t, id: 'tt_' + idx, anchorDate: todayStr, order: idx }));
    }

    function buildDefaultTasks(todayStr) {
      return buildTimetableTasks(todayStr);
    }

    /* ==========================================================================
       2. LOCAL DATE & TIME HELPERS
       ========================================================================== */
    function getLocalDateStr(dateObj = new Date()) {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function parseLocalDate(dateStr) {
      const [y, m, d] = dateStr.split('-').map(Number);
      return new Date(y, m - 1, d, 12, 0, 0);
    }

    function addDays(dateStr, n) {
      const dt = parseLocalDate(dateStr);
      dt.setDate(dt.getDate() + n);
      return getLocalDateStr(dt);
    }

    function diffDays(fromStr, toStr) {
      return Math.round((parseLocalDate(toStr) - parseLocalDate(fromStr)) / (1000 * 60 * 60 * 24));
    }

    function formatDisplayDate(dateStr) {
      return parseLocalDate(dateStr).toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
      });
    }

    function formatTime12h(hhmm) {
      if (!hhmm || !hhmm.includes(':')) return hhmm || '';
      const [hStr, mStr] = hhmm.split(':');
      let h = parseInt(hStr, 10);
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return `${String(h).padStart(2, '0')}:${mStr} ${ampm}`;
    }

    function getCurrentFormattedTime() {
      return new Date().toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: true
      });
    }


    /* Compare the time a task was actually done with its scheduled time */
    function minsFromAmPm(str) {
      const m = /(\d{1,2}):(\d{2})\s*([AP]M)/i.exec(str || '');
      if (!m) return null;
      let h = parseInt(m[1], 10) % 12; if (m[3].toUpperCase() === 'PM') h += 12;
      return h * 60 + parseInt(m[2], 10);
    }
    function minsFromHHMM(str) {
      const m = /^(\d{1,2}):(\d{2})$/.exec(str || '');
      return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : null;
    }
    function fmtDur(mins) {
      const a = Math.abs(Math.round(mins)), h = Math.floor(a / 60), m = a % 60;
      return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
    }
    function timingNote(t, dateStr) {
      const sched = minsFromHHMM(t.reminderTime);
      if (sched === null) return '';
      if (t.done) {
        const doneAt = minsFromAmPm(t.completedAt);
        if (doneAt === null) return '';
        let d = doneAt - sched;
        if (d > 720) d -= 1440; if (d < -720) d += 1440;
        if (Math.abs(d) <= 2) return `<span class="tnote ontime">✓ on time</span>`;
        return d > 0 ? `<span class="tnote ${d >= 60 ? 'late2' : 'late'}">⏱ ${fmtDur(d)} late</span>`
                     : `<span class="tnote early">⚡ ${fmtDur(d)} early</span>`;
      }
      if (dateStr && dateStr === getLocalDateStr()) {
        const now = new Date(), d = now.getHours() * 60 + now.getMinutes() - sched;
        if (d > 0) return `<span class="tnote late2">⚠ overdue ${fmtDur(d)}</span>`;
      }
      return '';
    }

    function getCurrentHHMM() {
      const now = new Date();
      return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }

    function getMonthKey(dateStr) {
      return dateStr.slice(0, 7);
    }

    function emptyStateIllustration(message = 'There are no items here!') {
      return `
        <div class="empty-state">
          <svg viewBox="0 0 140 110" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="70" cy="96" rx="48" ry="8" fill="var(--bg-subtle)"/>
            <rect x="34" y="22" width="72" height="66" rx="14" fill="var(--bg-subtle)" stroke="var(--border)" stroke-width="2"/>
            <rect x="48" y="38" width="44" height="8" rx="4" fill="var(--accent-soft)"/>
            <rect x="48" y="54" width="32" height="8" rx="4" fill="var(--border)"/>
            <circle cx="98" cy="26" r="14" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
            <path d="M93 26L97 30L104 22" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <div style="font-weight:600; color:var(--text-secondary);">${escapeHtml(message)}</div>
        </div>
      `;
    }

    /* ==========================================================================
       3. STATE MANAGEMENT & SAFE MIGRATION OF EXISTING LOCALSTORAGE DATA
       ========================================================================== */
    let state = null;
    let activeTab = 'home';
    let selectedStripDate = null;
    let selectedTasksCatFilter = 'all';
    let openCategoryModalId = null;
    let calendarMonthDate = new Date();
    let reminderBannerDismissedFor = null;
    let notifiedTasksToday = new Set();

    function createInitialState() {
      const today = getLocalDateStr();
      return {
        schemaVersion: 2,
        profile: {
          name: 'Arjun',
          startDate: today,
          currentDay: 1,
          attemptNumber: 1,
          xp: 0,
          longestStreak: 0
        },
        settings: {
          darkMode: false,
          notificationsEnabled: false,
          telegramBotToken: '',
          telegramChatId: '',
          telegramEnabled: false,
          whatsappEnabled: false,
          whatsappPhone: '',
          whatsappApiKey: '',
          whatsappLeadMinutes: 15
        },
        categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
        tasks: buildDefaultTasks(today),
        days: {},
        activeDate: today,
        restTokens: {
          monthKey: getMonthKey(today),
          remaining: 2,
          usedDates: []
        },
        challengeLog: []
      };
    }

    function migrateState(loaded) {
      const base = createInitialState();
      const merged = {
        ...base,
        ...loaded,
        profile: { ...base.profile, ...(loaded.profile || {}) },
        settings: { ...base.settings, ...(loaded.settings || {}) },
        restTokens: { ...base.restTokens, ...(loaded.restTokens || {}) },
        categories: Array.isArray(loaded.categories) && loaded.categories.length ? loaded.categories : base.categories,
        tasks: Array.isArray(loaded.tasks) ? loaded.tasks : base.tasks,
        days: loaded.days || {},
        challengeLog: Array.isArray(loaded.challengeLog) ? loaded.challengeLog : []
      };

      // Ensure every task snapshot in every day has completedAt field (null if not set)
      Object.values(merged.days).forEach(dayRec => {
        if (Array.isArray(dayRec.tasks)) {
          dayRec.tasks.forEach(t => {
            if (typeof t.completedAt === 'undefined') {
              t.completedAt = t.done ? 'Recorded' : null;
            }
          });
        }
      });

      merged.schemaVersion = 2;
      return merged;
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          state = createInitialState();
          saveState();
          return;
        }
        state = migrateState(JSON.parse(raw));
        saveState();
      } catch (e) {
        console.error('Failed to parse state, resetting:', e);
        state = createInitialState();
        saveState();
      }
    }

    function saveState() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    /* ==========================================================================
       4. CHALLENGE LOGIC, DAY ROLLOVER & COMPLETION TIMESTAMPS
       ========================================================================== */
    function isTaskScheduledForDate(task, dateStr) {
      if (task.repeat === 'weekdays' && Array.isArray(task.days)) {
        return task.days.includes(parseLocalDate(dateStr).getDay());
      }
      if (task.repeat === 'alternate') {
        const anchor = task.anchorDate || state.profile.startDate;
        return Math.abs(diffDays(anchor, dateStr)) % 2 === 0;
      }
      return true;
    }

    function createDaySnapshot(dateStr, dayNumber) {
      const catMap = Object.fromEntries(state.categories.map(c => [c.id, c]));
      const sortedTasks = [...state.tasks].sort((a, b) => a.order - b.order);
      const dayTasks = sortedTasks
        .filter(t => isTaskScheduledForDate(t, dateStr))
        .map(t => {
          const cat = catMap[t.categoryId] || { name: 'General', icon: '📌' };
          return {
            id: t.id,
            name: t.name,
            categoryId: t.categoryId,
            categoryName: cat.name,
            categoryIcon: cat.icon,
            reminderTime: t.reminderTime || '09:00',
            hasMinutes: !!t.hasMinutes,
            minutes: 0,
            done: false,
            completedAt: null
          };
        });

      return {
        date: dateStr,
        dayNumber,
        tasks: dayTasks,
        score: 0,
        status: 'partial',
        restTokenUsed: false,
        resumeSubmitted: false,
        journal: '',
        submittedAt: null,
        xpEarned: 0
      };
    }

    function computeDayScore(dayRecord) {
      if (!dayRecord || !dayRecord.tasks.length) return 100;
      const doneCount = dayRecord.tasks.filter(t => t.done).length;
      return Math.round((doneCount / dayRecord.tasks.length) * 100);
    }

    function syncMonthTokens(todayStr) {
      const curMonth = getMonthKey(todayStr);
      if (state.restTokens.monthKey !== curMonth) {
        state.restTokens = { monthKey: curMonth, remaining: 2, usedDates: [] };
      }
    }

    function getLockedPendingDate() {
      const todayStr = getLocalDateStr();
      if (state.activeDate && state.activeDate < todayStr) {
        const rec = state.days[state.activeDate];
        if (rec && !rec.resumeSubmitted) return state.activeDate;
      }
      return null;
    }

    function ensureTodayReady() {
      const todayStr = getLocalDateStr();
      syncMonthTokens(todayStr);

      if (getLockedPendingDate()) {
        if (!selectedStripDate) selectedStripDate = getLockedPendingDate();
        return;
      }

      if (state.activeDate && state.activeDate < todayStr) {
        const gap = diffDays(state.activeDate, todayStr);
        if (gap > 1) {
          const brokeDate = addDays(state.activeDate, 1);
          for (let i = 1; i < gap; i++) {
            const dStr = addDays(state.activeDate, i);
            if (!state.days[dStr]) {
              const snap = createDaySnapshot(dStr, state.profile.currentDay);
              snap.status = 'missed';
              snap.resumeSubmitted = true;
              snap.journal = 'Missed day (app not opened).';
              state.days[dStr] = snap;
            }
          }
          failChallenge(brokeDate, 'Missed day(s) without completing tasks');
        }
      }

      state.activeDate = todayStr;
      if (!state.days[todayStr]) {
        state.days[todayStr] = createDaySnapshot(todayStr, state.profile.currentDay);
      }
      if (!selectedStripDate || selectedStripDate > todayStr) {
        selectedStripDate = todayStr;
      }
      saveState();
    }

    function failChallenge(dateBroke, reasonText) {
      const daysCompleted = Math.max(0, state.profile.currentDay - 1);
      if (daysCompleted > state.profile.longestStreak) {
        state.profile.longestStreak = daysCompleted;
      }
      state.challengeLog.unshift({
        attemptNumber: state.profile.attemptNumber,
        startDate: state.profile.startDate,
        endDate: dateBroke,
        daysCompleted,
        dateBroke,
        reason: reasonText || 'Score below 100% without Rest Token'
      });

      const todayStr = getLocalDateStr();
      state.profile.attemptNumber += 1;
      state.profile.currentDay = 1;
      state.profile.startDate = todayStr;
      saveState();
    }

    function getCurrentStreak() {
      let streak = Math.max(0, state.profile.currentDay - 1);
      const todayRec = state.days[state.activeDate];
      if (todayRec && computeDayScore(todayRec) === 100) streak += 1;
      return streak;
    }

    function toggleTask(dateStr, taskId) {
      const rec = state.days[dateStr];
      if (!rec || rec.resumeSubmitted) {
        showToast('This day is already locked.');
        return;
      }
      const task = rec.tasks.find(t => t.id === taskId);
      if (!task) return;

      task.done = !task.done;
      if (task.done) {
        task.completedAt = getCurrentFormattedTime();
        state.profile.xp += 10;
        rec.xpEarned = (rec.xpEarned || 0) + 10;
      } else {
        task.completedAt = null;
        state.profile.xp = Math.max(0, state.profile.xp - 10);
        rec.xpEarned = Math.max(0, (rec.xpEarned || 0) - 10);
      }

      rec.score = computeDayScore(rec);
      if (!rec.restTokenUsed) {
        rec.status = rec.score === 100 ? 'complete' : 'partial';
      }
      if (rec.score === 100) {
        showToast('🎉 100% Complete! Incredible discipline!');
      }
      saveState();

      if (openCategoryModalId) {
        renderCategoryTasksModal(openCategoryModalId, dateStr);
      }
      renderActiveScreen();
    }

    function adjustTaskMinutes(dateStr, taskId, delta) {
      const rec = state.days[dateStr];
      if (!rec || rec.resumeSubmitted) return;
      const task = rec.tasks.find(t => t.id === taskId);
      if (!task) return;
      task.minutes = Math.max(0, (task.minutes || 0) + delta);
      saveState();
      if (openCategoryModalId) {
        renderCategoryTasksModal(openCategoryModalId, dateStr);
      }
      renderActiveScreen();
    }

    /* ==========================================================================
       5. NOTIFICATIONS, WHATSAPP (15-MIN PRE-TASK) & TELEGRAM HOOKS
       ========================================================================== */
    const WA_SENT_STORAGE_KEY = 'challenge100_wa_sent_v1';

    function getWhatsAppSentSet(dateStr) {
      try {
        const raw = localStorage.getItem(WA_SENT_STORAGE_KEY);
        if (!raw) return new Set();
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === dateStr && Array.isArray(parsed.ids)) {
          return new Set(parsed.ids);
        }
      } catch (e) {}
      return new Set();
    }

    function markWhatsAppSentToday(dateStr, taskId) {
      try {
        const sent = getWhatsAppSentSet(dateStr);
        sent.add(taskId);
        localStorage.setItem(WA_SENT_STORAGE_KEY, JSON.stringify({
          date: dateStr,
          ids: Array.from(sent)
        }));
      } catch (e) {}
    }

    async function sendWhatsAppReminder(message, { isTest = false } = {}) {
      const phone = String(state.settings.whatsappPhone || '').replace(/[^\d+]/g, '');
      const apikey = String(state.settings.whatsappApiKey || '').trim();
      if (!isTest && !state.settings.whatsappEnabled) return { ok: false, error: 'WhatsApp reminders disabled' };
      if (!phone || !apikey) return { ok: false, error: 'Phone number and API key required' };

      try {
        const res = await fetch('/api/whatsapp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, apikey, text: message })
        });

        if (res.status !== 404 && res.status !== 405) {
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.ok !== false) return { ok: true };
          return { ok: false, error: data.error || `HTTP ${res.status}` };
        }
      } catch (e) {
        // Fall through to direct CallMeBot request when running on a static-only server
      }

      try {
        const directUrl =
          `https://api.callmebot.com/whatsapp.php` +
          `?phone=${encodeURIComponent(phone)}` +
          `&text=${encodeURIComponent(message)}` +
          `&apikey=${encodeURIComponent(apikey)}`;
        await fetch(directUrl, { method: 'GET', mode: 'no-cors' });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err && err.message ? err.message : 'Network error' };
      }
    }

    function sendTelegramReminder(message) {
      if (!state.settings.telegramEnabled || !state.settings.telegramBotToken || !state.settings.telegramChatId) return;
      const url = `https://api.telegram.org/bot${encodeURIComponent(state.settings.telegramBotToken)}/sendMessage`;
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: state.settings.telegramChatId, text: `🔔 100% Challenge:\n${message}` })
      }).catch(() => {});
    }

    function checkReminders() {
      const todayStr = getLocalDateStr();
      const rec = state.days[todayStr];
      if (!rec || rec.resumeSubmitted) return;

      const now = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const nowHHMM = getCurrentHHMM();
      const pendingDue = rec.tasks.filter(t => !t.done && t.reminderTime <= nowHHMM);

      const dot = document.getElementById('bell-dot');
      if (dot) dot.classList.toggle('visible', pendingDue.length > 0);

      const banner = document.getElementById('home-reminder-banner');
      const bannerText = document.getElementById('home-reminder-text');
      if (banner && bannerText) {
        if (pendingDue.length > 0 && reminderBannerDismissedFor !== todayStr + '_' + pendingDue.length) {
          banner.style.display = 'flex';
          bannerText.textContent = `${pendingDue[0].name} (${formatTime12h(pendingDue[0].reminderTime)})${pendingDue.length > 1 ? ` +${pendingDue.length - 1} more` : ''}`;
        } else {
          banner.style.display = 'none';
        }
      }

      if (state.settings.whatsappEnabled && state.settings.whatsappPhone && state.settings.whatsappApiKey) {
        const leadMins = Math.max(1, Math.min(120, Number(state.settings.whatsappLeadMinutes) || 15));
        const waSentToday = getWhatsAppSentSet(todayStr);
        rec.tasks.forEach(t => {
          if (t.done || waSentToday.has(t.id)) return;
          const schedMins = minsFromHHMM(t.reminderTime);
          if (schedMins === null) return;
          const minsLeft = schedMins - nowMins;
          if (minsLeft > 0 && minsLeft <= leadMins) {
            markWhatsAppSentToday(todayStr, t.id);
            const msg =
              `⏰ *${leadMins} Min Reminder — 100% Challenge*\n\n` +
              `📌 Task: *${t.name}* (${t.categoryName})\n` +
              `🕒 Time: ${formatTime12h(t.reminderTime)} (${minsLeft} min baaki hain)\n\n` +
              `Yeh task abhi complete nahi hua hai — kar lo, time hai abhi!`;
            sendWhatsAppReminder(msg);
          }
        });
      }

      if (state.settings.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
        rec.tasks.forEach(t => {
          const key = `${todayStr}_${t.id}`;
          if (!t.done && t.reminderTime === nowHHMM && !notifiedTasksToday.has(key)) {
            notifiedTasksToday.add(key);
            new Notification('100% Challenge Reminder', {
              body: `Time for: ${t.name} (${t.categoryName})`,
              icon: 'assets/icons/icon-192.png'
            });
            sendTelegramReminder(`Time for: ${t.name} (${t.categoryName})`);
          }
        });
      }
    }

    function dismissReminderBanner() {
      const todayStr = getLocalDateStr();
      const rec = state.days[todayStr];
      const nowHHMM = getCurrentHHMM();
      const count = rec ? rec.tasks.filter(t => !t.done && t.reminderTime <= nowHHMM).length : 0;
      reminderBannerDismissedFor = todayStr + '_' + count;
      document.getElementById('home-reminder-banner').style.display = 'none';
    }

    /* ==========================================================================
       6. HOME SCREEN RENDERING
       ========================================================================== */
    function renderDateStrip() {
      const todayStr = getLocalDateStr();
      const stripEl = document.getElementById('home-date-strip');
      const days = [];
      for (let i = -6; i <= 4; i++) {
        days.push(addDays(todayStr, i));
      }
      const active = selectedStripDate || state.activeDate || todayStr;

      stripEl.innerHTML = days.map(dStr => {
        const dt = parseLocalDate(dStr);
        const weekday = dt.toLocaleDateString('en-US', { weekday: 'short' });
        const dayNum = dt.getDate();
        const rec = state.days[dStr];
        let dotColor = 'transparent';
        if (rec) {
          if (rec.restTokenUsed) dotColor = 'var(--purple)';
          else if (rec.score === 100) dotColor = 'var(--green)';
          else if (rec.resumeSubmitted) dotColor = 'var(--red)';
          else dotColor = 'var(--yellow)';
        }
        return `
          <div class="date-pill ${dStr === active ? 'active' : ''}" onclick="selectStripDate('${dStr}')">
            <span class="dp-day">${weekday}</span>
            <span class="dp-num">${dayNum}</span>
            <span class="dp-dot" style="background:${dStr === active ? '#fff' : dotColor};"></span>
          </div>
        `;
      }).join('');
    }

    function selectStripDate(dateStr) {
      const todayStr = getLocalDateStr();
      if (dateStr > todayStr) {
        showToast('Future day is not unlocked yet.');
        return;
      }
      selectedStripDate = dateStr;
      renderHome();
    }

    /* ==========================================================================
       MOTIVATION HERO (inline SVG illustrations, no external images) + SCORE RING
       ========================================================================== */
    const MOTIVATION_SCENES = [
      { img: 'assets/motivation/m01.jpg', quote: "Don’t think about giving up." },
      { img: 'assets/motivation/m02.jpg', quote: "There is no tomorrow. Do it today." },
      { img: 'assets/motivation/m03.jpg', quote: "Remember why you started." },
      { img: 'assets/motivation/m04.jpg', quote: "Your biggest competition is the voice telling you that you can’t." },
      { img: 'assets/motivation/m05.jpg', quote: "1% better every day makes you about 37 times better in a year. 1% worse takes you to zero. Choice is yours." },
      { img: 'assets/motivation/m06.jpg', quote: "No glory without a cost. Even heaven requires you to die first.", by: "" },
      { img: 'assets/motivation/m07.jpg', quote: "Kill lust before it kills you.", by: "" },
      { img: 'assets/motivation/m08.jpg', quote: "Until I get what I want, I will not give up. Not giving up is my only weapon.", by: "Asta" },
      { img: 'assets/motivation/m09.jpg', quote: "Not everyone who works hard is rewarded. But all those who succeed have worked hard.", by: "Makunouchi Ippo" },
      { img: 'assets/motivation/m10.jpg', quote: "The only thing we’re allowed to do is believe that we won’t regret the choice we made.", by: "" }
    ];
    let motivationOffset = 0;

    function greetingWord() {
      const h = new Date().getHours();
      return h < 12 ? 'Good morning' : (h < 17 ? 'Good afternoon' : 'Good evening');
    }

    function renderHero(animate) {
      const todayStr = getLocalDateStr();
      const base = Math.abs(diffDays('2026-01-01', todayStr));
      const sceneIdx = (base + motivationOffset) % MOTIVATION_SCENES.length;
      const scene = MOTIVATION_SCENES[sceneIdx];
      window._sceneIdx = sceneIdx;
      applyHeroTheme(sceneIdx);
      const art = document.getElementById('hero-art');
      const quote = document.getElementById('hero-quote');
      const dayEl = document.getElementById('hero-day');
      if (!art || !quote) return;
      if (dayEl) dayEl.textContent = state.profile.currentDay;
      const apply = () => {
        if (scene.img) {
          art.classList.add('img-mode');
          art.style.setProperty('--hero-img', `url('${new URL(scene.img, document.baseURI).href}')`);  // absolute, because CSS resolves url() relative to the stylesheet
          art.innerHTML = `<img src="${scene.img}" alt="Motivation" />`;
        } else {
          art.classList.remove('img-mode');
          art.style.removeProperty('--hero-img');
          art.innerHTML = scene.svg;
        }
        quote.textContent = scene.quote; art.style.opacity = 1; quote.style.opacity = 1;
        const by = document.getElementById('hero-by'); if (by) by.textContent = scene.by ? '— ' + scene.by : '';
        renderHeroDots(sceneIdx);
      };
      if (animate) {
        art.style.opacity = 0; quote.style.opacity = 0;
        setTimeout(apply, 220);
      } else { apply(); }
    }

    /* Page background theme per motivation image (index matches MOTIVATION_SCENES) */
    const PURPLE_THEME = { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #2B0303 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #140000 0%, transparent 65%), #0A0A0A', '#8A0303', '#2B0303', '#B30000'] };
    const SCENE_THEMES = [
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #0B1F52 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #2B0303 0%, transparent 65%), #0A0A0A', '#1D4ED8', '#8A0303', '#0B1F52'] } /* Goku */,
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #08323F 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #2B0303 0%, transparent 65%), #0A0A0A', '#0891B2', '#8A0303', '#064E3B'] } /* Deku */,
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #3D3300 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #1A1A1A 0%, transparent 65%), #0A0A0A', '#CA8A04', '#52525B', '#3D3300'] } /* Remember */,
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #3D0404 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #1A0000 0%, transparent 65%), #0A0A0A', '#B30000', '#8A0303', '#2B0303'] } /* Guts */,
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #4A2008 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #2B0303 0%, transparent 65%), #0A0A0A', '#EA580C', '#8A0303', '#7C2D12'] } /* Sunset */,
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #1B2433 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #2B0303 0%, transparent 65%), #0A0A0A', '#475569', '#8A0303', '#1E293B'] },
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #2A2A2E 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #1A0000 0%, transparent 65%), #0A0A0A', '#52525B', '#8A0303', '#27272A'] },
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #3D0A0A 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #141414 0%, transparent 65%), #0A0A0A', '#B30000', '#52525B', '#7F1D1D'] },
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #5A4632 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #5C0202 0%, transparent 65%), #0A0A0A', '#D6B38A', '#B30000', '#78350F'] },
      { dark: ['radial-gradient(ellipse 85% 65% at 12% 0%, #14213D 0%, transparent 62%), radial-gradient(ellipse 70% 60% at 100% 100%, #2B0303 0%, transparent 65%), #0A0A0A', '#1E3A8A', '#8A0303', '#334155'] }
    ];
    let lastThemeKey = null;

    function applyHeroTheme(sceneIdx) {
      const root = document.documentElement;
      const mode = 'dark';
      const t = (SCENE_THEMES[sceneIdx] || PURPLE_THEME)[mode];
      const key = mode + '|' + t[0];
      if (key === lastThemeKey) return;
      const fade = document.getElementById('bg-fade');
      if (fade && lastThemeKey !== null) {
        // crossfade: show the old gradient on top, swap the real one, then fade the old one away
        fade.style.transition = 'none';
        fade.style.background = getComputedStyle(root).getPropertyValue('--bg-grad');
        fade.style.opacity = 1;
        void fade.offsetWidth;
        fade.style.transition = '';
      }
      root.style.setProperty('--bg-grad', t[0]);
      root.style.setProperty('--blob1', t[1]);
      root.style.setProperty('--blob2', t[2]);
      root.style.setProperty('--blob3', t[3]);
      if (fade && lastThemeKey !== null) fade.style.opacity = 0;
      lastThemeKey = key;
    }

    function renderHeroDots(active) {
      const d = document.getElementById('hero-dots'); if (!d) return;
      d.innerHTML = MOTIVATION_SCENES.map((_, i) => `<button class="hero-dot ${i === active ? 'on' : ''}" aria-label="Motivation ${i + 1}" onclick="goMotivation(${i})"></button>`).join('');
    }
    function goMotivation(i) {
      const base = Math.abs(diffDays('2026-01-01', getLocalDateStr()));
      motivationOffset = ((i - base) % MOTIVATION_SCENES.length + MOTIVATION_SCENES.length) % MOTIVATION_SCENES.length;
      renderHero(true);
    }

    function cycleMotivation() {
      motivationOffset = (motivationOffset + 1) % MOTIVATION_SCENES.length;
      renderHero(true);
    }

    function updateScoreRing(done, total) {
      const fg = document.getElementById('hero-ring-fg');
      const txt = document.getElementById('hero-ring-text');
      if (!fg || !txt) return;
      const C = 314.16;
      const frac = total ? done / total : 0;
      fg.style.strokeDashoffset = String(C * (1 - frac));
      txt.textContent = `${done}/${total}`;
    }

    function renderHome() {
      const todayStr = getLocalDateStr();
      const lockedDate = getLockedPendingDate();
      const viewDate = lockedDate || selectedStripDate || state.activeDate || todayStr;
      const dayRec = state.days[viewDate];

      document.getElementById('home-greeting').textContent = `${greetingWord()}, ${state.profile.name}`;
      document.getElementById('home-date-label').textContent = formatDisplayDate(viewDate);
      document.getElementById('btn-theme-quick').textContent = state.settings.darkMode ? '☀️' : '🌙';

      renderDateStrip();

      // Lock banner
      const lockBanner = document.getElementById('home-lock-banner');
      if (lockedDate) {
        lockBanner.style.display = 'flex';
        document.getElementById('home-lock-text').textContent =
          `Your resume for ${formatDisplayDate(lockedDate)} must be submitted to unlock today.`;
      } else {
        lockBanner.style.display = 'none';
      }

      // Streak section
      const curStreak = getCurrentStreak();
      const bestStreak = Math.max(state.profile.longestStreak || 0, curStreak);
      document.getElementById('home-attempt-badge').textContent = `Attempt #${state.profile.attemptNumber}`;
      document.getElementById('streak-current').textContent = `🔥 ${curStreak}d`;
      document.getElementById('streak-best').textContent = `🏆 ${bestStreak}d`;
      document.getElementById('streak-day').textContent = `${state.profile.currentDay} / 365`;
      document.getElementById('streak-tokens').textContent = `${state.restTokens.remaining} left`;

      // Last 14 days dots
      const dotsEl = document.getElementById('dots-14-row');
      let dotsHtml = '';
      for (let i = 13; i >= 0; i--) {
        const dStr = addDays(todayStr, -i);
        const rec = state.days[dStr];
        let cls = '';
        let title = formatDisplayDate(dStr);
        if (rec) {
          if (rec.restTokenUsed) { cls = 'rest'; title += ' • Rest Token'; }
          else if (rec.score === 100) { cls = 'complete'; title += ' • 100%'; }
          else if (rec.resumeSubmitted && rec.score < 100) { cls = 'missed'; title += ` • ${rec.score}%`; }
          else { cls = 'partial'; title += ` • ${rec.score}%`; }
        }
        if (dStr === todayStr) cls += ' today';
        dotsHtml += `<div class="day-dot-14 ${cls}" title="${title}" onclick="openDayFromCalendar('${dStr}')"></div>`;
      }
      dotsEl.innerHTML = dotsHtml;

      // Score Card
      const total = dayRec ? dayRec.tasks.length : 0;
      const done = dayRec ? dayRec.tasks.filter(t => t.done).length : 0;
      const pct = total ? Math.round((done / total) * 100) : 0;
      document.getElementById('hero-score-pct').textContent = `${pct}%`;
      document.getElementById('hero-tasks-count').textContent = `${done}/${total} tasks`;
      document.getElementById('hero-progress-fill').style.width = `${pct}%`;
      document.getElementById('hero-score-status').textContent =
        pct === 100 ? '100% achieved! Ready to submit your Daily Resume tonight.' : `${total - done} task(s) remaining for 100%.`;

      updateScoreRing(done, total);
      renderHero(false);

      // Quote
      const qIdx = Math.abs(diffDays('2026-01-01', todayStr)) % MOTIVATIONAL_QUOTES.length;
      document.getElementById('home-quote-text').textContent = MOTIVATIONAL_QUOTES[qIdx];

      // Categories Grid
      const catGrid = document.getElementById('home-categories-grid');
      if (!dayRec || !state.categories.length) {
        catGrid.innerHTML = emptyStateIllustration('There are no items here!');
      } else {
        catGrid.innerHTML = state.categories.map(cat => {
          const catTasks = dayRec.tasks.filter(t => t.categoryId === cat.id);
          const catDone = catTasks.filter(t => t.done).length;
          const catTotal = catTasks.length;
          const catPct = catTotal ? Math.round((catDone / catTotal) * 100) : 100;
          return `
            <div class="cat-card" onclick="openCategoryTasksModal('${cat.id}', '${viewDate}')">
              <div class="cat-card-top">
                <div class="cat-icon-box">${cat.icon}</div>
                <span class="badge ${catPct === 100 && catTotal > 0 ? 'badge-green' : 'badge-blue'}">${catPct}%</span>
              </div>
              <div class="cat-card-name">${escapeHtml(cat.name)}</div>
              <div class="cat-card-count">${catDone} / ${catTotal} tasks done</div>
              <div class="progress-bar-track">
                <div class="progress-bar-fill" style="width:${catPct}%; background:${catPct === 100 && catTotal > 0 ? 'var(--green)' : 'var(--accent)'};"></div>
              </div>
            </div>
          `;
        }).join('');
      }

      // Next Pending Tasks (short list)
      const pendingCard = document.getElementById('home-pending-card');
      const pending = dayRec ? dayRec.tasks.filter(t => !t.done).slice(0, 4) : [];
      if (lockedDate) {
        pendingCard.innerHTML = emptyStateIllustration('Submit yesterday’s resume to unlock today!');
      } else if (!pending.length) {
        pendingCard.innerHTML = emptyStateIllustration('All tasks completed for this day!');
      } else {
        pendingCard.innerHTML = pending.map(t => renderTaskRowHtml(viewDate, t)).join('');
      }

      checkReminders();
    }

    function renderTaskRowHtml(dateStr, t) {
      const canEditRow = !!(state.days[dateStr] && !state.days[dateStr].resumeSubmitted);
      const statusText = t.done
        ? `<span style="color:var(--green); font-weight:600;">Done at ${escapeHtml(t.completedAt || 'Recorded')}</span> ${timingNote(t, dateStr)}`
        : `<span style="color:var(--yellow); font-weight:600;">Pending</span> ${timingNote(t, dateStr)}`;
      return `
        <div class="task-row ${t.done ? 'done' : ''}" onclick="toggleTask('${dateStr}', '${t.id}')">
          <div class="custom-checkbox">
            <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="task-info">
            <div class="task-title">${escapeHtml(t.name)}</div>
            <div class="task-meta">
              <span>${t.categoryIcon} ${escapeHtml(t.categoryName)}</span>
              <span>•</span>
              <span>⏰ ${formatTime12h(t.reminderTime)}</span>
              <span>•</span>
              ${statusText}
            </div>
          </div>
          ${t.hasMinutes ? `
            <div class="minutes-control" onclick="event.stopPropagation()">
              <button class="min-btn" onclick="adjustTaskMinutes('${dateStr}', '${t.id}', -5)">−</button>
              <span>${t.minutes || 0}m</span>
              <button class="min-btn" onclick="adjustTaskMinutes('${dateStr}', '${t.id}', 5)">+</button>
            </div>
          ` : ''}
          ${canEditRow ? `
            <div class="task-actions" onclick="event.stopPropagation()">
              <button class="ta-btn" title="Edit task" aria-label="Edit task" onclick="openTaskFormModal('${t.id}')">✎</button>
              <button class="ta-btn ta-del" title="Delete task" aria-label="Delete task" onclick="confirmDeleteTask('${t.id}', '${dateStr}')">🗑</button>
            </div>` : ''}
        </div>
      `;
    }

    /* ---- Delete a task from the Tasks list: today only, or from the whole routine ---- */
    function confirmDeleteTask(taskId, dateStr) {
      const rec = state.days[dateStr];
      const t = (rec ? rec.tasks.find(x => x.id === taskId) : null) || state.tasks.find(x => x.id === taskId);
      if (!t) return;
      openModal('Delete task?', `
        <div class="card" style="margin-bottom:14px;">
          <div class="section-title" style="font-size:16px;">${escapeHtml(t.name)}</div>
          <div class="section-sub" style="margin-top:4px;">⏰ ${formatTime12h(t.reminderTime)}</div>
        </div>
        <p style="font-size:13.5px; color:var(--text-secondary); margin:0 0 16px;">
          <b>Skip today only</b> removes it from today but keeps it in your weekly routine.<br>
          <b>Delete from routine</b> removes it from today and all future days. Past days stay untouched.
        </p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <button class="btn btn-secondary btn-full" onclick="doDeleteTask('${taskId}', '${dateStr}', false)">Skip today only</button>
          <button class="btn btn-danger btn-full" onclick="doDeleteTask('${taskId}', '${dateStr}', true)">Delete from routine</button>
          <button class="btn btn-secondary btn-full" onclick="closeModal()">Cancel</button>
        </div>
      `);
    }

    function doDeleteTask(taskId, dateStr, forever) {
      if (forever) state.tasks = state.tasks.filter(t => t.id !== taskId);
      const rec = state.days[dateStr];
      if (rec && !rec.resumeSubmitted) {
        const snap = rec.tasks.find(x => x.id === taskId);
        if (snap && snap.done) {
          state.profile.xp = Math.max(0, state.profile.xp - 10);
          rec.xpEarned = Math.max(0, (rec.xpEarned || 0) - 10);
        }
        rec.tasks = rec.tasks.filter(x => x.id !== taskId);
        rec.score = computeDayScore(rec);
        if (!rec.restTokenUsed) rec.status = rec.score === 100 ? 'complete' : 'partial';
      }
      saveState();
      closeModal();
      showToast(forever ? 'Task deleted from your routine.' : 'Task skipped for today.');
      renderActiveScreen();
    }

    function openCategoryTasksModal(catId, dateStr) {
      openCategoryModalId = catId;
      renderCategoryTasksModal(catId, dateStr);
    }

    function renderCategoryTasksModal(catId, dateStr) {
      const cat = state.categories.find(c => c.id === catId);
      const rec = state.days[dateStr];
      if (!cat || !rec) return;
      const tasks = rec.tasks.filter(t => t.categoryId === catId);
      const html = tasks.length
        ? tasks.map(t => renderTaskRowHtml(dateStr, t)).join('')
        : emptyStateIllustration('There are no items here!');
      openModal(`${cat.icon} ${cat.name} (${formatDisplayDate(dateStr)})`, html, () => {
        openCategoryModalId = null;
      });
    }

    /* ==========================================================================
       7. TASKS SCREEN
       ========================================================================== */
    function renderTasksScreen() {
      const targetDate = getLockedPendingDate() || selectedStripDate || state.activeDate || getLocalDateStr();
      const rec = state.days[targetDate];
      document.getElementById('tasks-screen-sub').textContent = `Showing tasks for ${formatDisplayDate(targetDate)}`;

      const pillsEl = document.getElementById('tasks-cat-pills');
      const cats = [{ id: 'all', name: 'All', icon: '✨' }, ...state.categories];
      pillsEl.innerHTML = cats.map(c => `
        <div class="date-pill ${selectedTasksCatFilter === c.id ? 'active' : ''}"
             style="min-width:auto; flex-direction:row; gap:6px; padding:9px 16px;"
             onclick="selectedTasksCatFilter='${c.id}'; renderTasksScreen();">
          <span>${c.icon}</span>
          <span style="font-size:13px; font-weight:600;">${escapeHtml(c.name)}</span>
        </div>
      `).join('');

      const listEl = document.getElementById('tasks-screen-list');
      if (!rec) {
        listEl.innerHTML = emptyStateIllustration('There are no items here!');
        return;
      }
      const filtered = selectedTasksCatFilter === 'all'
        ? rec.tasks
        : rec.tasks.filter(t => t.categoryId === selectedTasksCatFilter);

      if (!filtered.length) {
        listEl.innerHTML = emptyStateIllustration('There are no items here!');
        return;
      }
      listEl.innerHTML = filtered.map(t => renderTaskRowHtml(targetDate, t)).join('');
    }

    /* ==========================================================================
       8. CALENDAR SCREEN
       ========================================================================== */
    function renderCalendar() {
      const year = calendarMonthDate.getFullYear();
      const month = calendarMonthDate.getMonth();
      document.getElementById('cal-month-title').textContent =
        calendarMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

      const firstDayWeekday = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const todayStr = getLocalDateStr();

      let html = '';
      for (let i = 0; i < firstDayWeekday; i++) html += `<div class="cal-day empty"></div>`;

      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const rec = state.days[dateStr];
        let cls = 'future';
        if (dateStr > todayStr) cls = 'future';
        else if (rec) {
          if (rec.restTokenUsed) cls = 'rest';
          else if (rec.score === 100) cls = 'complete';
          else if (rec.resumeSubmitted && rec.score < 100) cls = 'missed';
          else cls = 'partial';
        } else if (dateStr < todayStr) {
          cls = dateStr >= state.profile.startDate ? 'missed' : 'future';
        }
        if (dateStr === todayStr) cls += ' today';

        html += `<div class="cal-day ${cls}" onclick="openDayFromCalendar('${dateStr}')">${d}</div>`;
      }
      document.getElementById('cal-grid').innerHTML = html;
      renderWeekRoutine();
    }

    /* ---- Weekly routine card (what to do on each day of the week) ---- */
    let weekRoutineDay = null; // 0 = Sun ... 6 = Sat
    function weekDatesFor(todayStr) {
      const t = parseLocalDate(todayStr), mondayOffset = (t.getDay() + 6) % 7, out = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - mondayOffset + i);
        out[d.getDay()] = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      }
      return out;
    }
    function pickWeekDay(d) { weekRoutineDay = d; renderWeekRoutine(); }
    function renderWeekRoutine() {
      const box = document.getElementById('week-routine'); if (!box) return;
      const todayStr = getLocalDateStr(), dates = weekDatesFor(todayStr);
      const todayDow = parseLocalDate(todayStr).getDay();
      if (weekRoutineDay === null) weekRoutineDay = todayDow;
      const order = [1, 2, 3, 4, 5, 6, 0], names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dateStr = dates[weekRoutineDay];
      const rec = state.days[dateStr];
      const cats = Object.fromEntries(state.categories.map(c => [c.id, c]));
      const list = state.tasks.filter(t => !t.deleted && isTaskScheduledForDate(t, dateStr))
        .sort((x, y) => (x.reminderTime || '').localeCompare(y.reminderTime || ''));
      const nowM = new Date().getHours() * 60 + new Date().getMinutes();
      const rows = list.map(t => {
        const snap = rec ? rec.tasks.find(x => x.id === t.id) : null;
        const c = cats[t.categoryId] || { icon: '📌', name: '' };
        const isToday = dateStr === todayStr, sched = minsFromHHMM(t.reminderTime);
        const state_ = snap && snap.done ? '✅' : (dateStr < todayStr ? '❌' : (isToday && sched !== null && sched < nowM ? '⏳' : '⭕'));
        return `<div class="wr-row ${snap && snap.done ? 'done' : ''}">
          <div class="wr-time">${formatTime12h(t.reminderTime)}</div>
          <div class="wr-dot">${state_}</div>
          <div class="wr-body"><div class="wr-name">${escapeHtml(t.name)}</div>
            <div class="section-sub">${c.icon} ${escapeHtml(c.name)}${snap && snap.done ? ' • Done ' + escapeHtml(snap.completedAt || '') + ' ' + timingNote(snap, dateStr) : ''}</div></div>
        </div>`;
      }).join('') || '<div class="section-sub">No tasks on this day.</div>';
      box.innerHTML = `
        <div class="section-title" style="margin-bottom:4px;">🗓️ Weekly Routine</div>
        <div class="section-sub" style="margin-bottom:14px;">This week's plan, day by day (${list.length} tasks on ${names[weekRoutineDay]})</div>
        <div class="wr-tabs">${order.map(d => `<button class="wr-tab ${d === weekRoutineDay ? 'on' : ''} ${d === todayDow ? 'today' : ''}" onclick="pickWeekDay(${d})">
          <span>${names[d]}</span><b>${parseLocalDate(dates[d]).getDate()}</b></button>`).join('')}</div>
        <div class="wr-list">${rows}</div>`;
    }

    function openDayFromCalendar(dateStr) {
      const todayStr = getLocalDateStr();
      if (dateStr > todayStr) { showToast('Future date — not unlocked yet.'); return; }
      const rec = state.days[dateStr];
      if (!rec) { showToast('No record for this date.'); return; }
      if (dateStr === state.activeDate && !rec.resumeSubmitted) { switchTab('resume'); return; }

      const doneTasks = rec.tasks.filter(t => t.done);
      const missedTasks = rec.tasks.filter(t => !t.done);
      const skillMins = rec.tasks.filter(t => t.hasMinutes && t.minutes > 0);

      openModal(`Resume • ${formatDisplayDate(dateStr)}`, `
        <div class="streak-metrics" style="grid-template-columns:1fr 1fr; margin-bottom:14px;">
          <div class="metric-pill"><div class="metric-label">Day Number</div><div class="metric-value">Day ${rec.dayNumber}</div></div>
          <div class="metric-pill"><div class="metric-label">Final Score</div><div class="metric-value">${rec.score}% ${rec.restTokenUsed ? '🟣' : ''}</div></div>
        </div>
        <div class="card" style="margin-bottom:12px;">
          <div class="section-title" style="font-size:15px; margin-bottom:8px;">Completed (${doneTasks.length})</div>
          ${doneTasks.length ? doneTasks.map(t => `
            <div class="resume-list-item">
              <span>✅ ${escapeHtml(t.name)}</span>
              <span class="section-sub">⏰ ${formatTime12h(t.reminderTime)} → Done ${escapeHtml(t.completedAt || 'Recorded')} ${timingNote(t, dateStr)}${t.hasMinutes ? ' • ' + t.minutes + 'm' : ''}</span>
            </div>
          `).join('') : '<div class="section-sub">None</div>'}
        </div>
        <div class="card" style="margin-bottom:12px;">
          <div class="section-title" style="font-size:15px; margin-bottom:8px;">Not Completed (${missedTasks.length})</div>
          ${missedTasks.length ? missedTasks.map(t => `
            <div class="resume-list-item">
              <span>❌ ${escapeHtml(t.name)}</span>
              <span class="section-sub">${escapeHtml(t.categoryName)} • Pending</span>
            </div>
          `).join('') : '<div class="section-sub">All tasks completed!</div>'}
        </div>
        ${skillMins.length ? `
          <div class="card" style="margin-bottom:12px;">
            <div class="section-title" style="font-size:15px; margin-bottom:8px;">Minutes Practiced</div>
            ${skillMins.map(t => `<div class="resume-list-item"><span>⏱️ ${escapeHtml(t.name)}</span><strong>${t.minutes} min</strong></div>`).join('')}
          </div>
        ` : ''}
        <div class="card">
          <div class="section-title" style="font-size:15px; margin-bottom:6px;">Journal</div>
          <p style="font-size:13.5px; color:var(--text-secondary); white-space:pre-wrap;">${escapeHtml(rec.journal || 'No journal entry written.')}</p>
        </div>
      `);
    }

    /* ---- Live clock chip on every page header + auto refresh of overdue notes ---- */
    function mountLiveClock() {
      document.querySelectorAll('header.top-bar').forEach(h => {
        if (h.querySelector('.live-clock')) return;
        let actions = h.querySelector('.top-actions');
        if (!actions) {
          actions = document.createElement('div'); actions.className = 'top-actions';
          Array.from(h.children).slice(1).forEach(c => actions.appendChild(c));
          h.appendChild(actions);
        }
        const chip = document.createElement('div'); chip.className = 'live-clock';
        chip.innerHTML = `
          <svg class="lc-face" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="22" class="lc-ring"/>
            <g class="lc-ticks"><line x1="24" y1="4" x2="24" y2="7"/><line x1="44" y1="24" x2="41" y2="24"/><line x1="24" y1="44" x2="24" y2="41"/><line x1="4" y1="24" x2="7" y2="24"/></g>
            <line class="lc-h" x1="24" y1="24" x2="24" y2="14"/>
            <line class="lc-m" x1="24" y1="24" x2="24" y2="8"/>
            <line class="lc-s" x1="24" y1="27" x2="24" y2="6"/>
            <circle cx="24" cy="24" r="2.4" class="lc-pin"/>
          </svg>
          <div class="lc-main">
            <div class="lc-row"><span class="lc-hm"></span><span class="lc-sec"></span><span class="lc-ampm"></span></div>
            <div class="lc-date"></div>
            <div class="lc-next"></div>
          </div>`;
        actions.insertBefore(chip, actions.firstChild);
      });
      tickClock();
    }
    function nextTaskLine() {
      const rec = state.days[state.activeDate];
      if (!rec || state.activeDate !== getLocalDateStr()) return '';
      const pending = rec.tasks.filter(t => !t.done && minsFromHHMM(t.reminderTime) !== null);
      if (!pending.length) return '🎉 All tasks done';
      const now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
      const upcoming = pending.filter(t => minsFromHHMM(t.reminderTime) >= nowM)
        .sort((a, b) => minsFromHHMM(a.reminderTime) - minsFromHHMM(b.reminderTime))[0];
      const overdue = pending.filter(t => minsFromHHMM(t.reminderTime) < nowM).length;
      if (upcoming) return `Next: ${upcoming.name} · in ${fmtDur(minsFromHHMM(upcoming.reminderTime) - nowM)}` + (overdue ? ` · ⚠ ${overdue} overdue` : '');
      return `⚠ ${overdue} task${overdue > 1 ? 's' : ''} overdue`;
    }
    function tickClock() {
      const now = new Date();
      const h12 = now.getHours() % 12 || 12, mm = String(now.getMinutes()).padStart(2, '0'), ss = now.getSeconds();
      const hm = `${String(h12).padStart(2, '0')}:${mm}`, sec = ':' + String(ss).padStart(2, '0');
      const ampm = now.getHours() >= 12 ? 'PM' : 'AM';
      const date = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' });
      const next = nextTaskLine();
      const hDeg = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5, mDeg = now.getMinutes() * 6 + ss * 0.1, sDeg = ss * 6;
      document.querySelectorAll('.live-clock').forEach(c => {
        c.querySelector('.lc-hm').textContent = hm; c.querySelector('.lc-sec').textContent = sec;
        c.querySelector('.lc-ampm').textContent = ampm; c.querySelector('.lc-date').textContent = date;
        const n = c.querySelector('.lc-next'); n.textContent = next; n.style.display = next ? '' : 'none';
        c.querySelector('.lc-h').setAttribute('transform', `rotate(${hDeg} 24 24)`);
        c.querySelector('.lc-m').setAttribute('transform', `rotate(${mDeg} 24 24)`);
        c.querySelector('.lc-s').setAttribute('transform', `rotate(${sDeg} 24 24)`);
      });
    }
    setInterval(tickClock, 1000);
    setInterval(() => {   // refresh "overdue" notes every minute, but never while a popup is open or the resume is being written
      const modalOpen = document.getElementById('modal-backdrop').classList.contains('open');
      if (!modalOpen && (activeTab === 'home' || activeTab === 'tasks' || activeTab === 'calendar')) renderActiveScreen();
    }, 60000);

    document.getElementById('cal-prev').addEventListener('click', () => { calendarMonthDate.setMonth(calendarMonthDate.getMonth() - 1); renderCalendar(); });
    document.getElementById('cal-next').addEventListener('click', () => { calendarMonthDate.setMonth(calendarMonthDate.getMonth() + 1); renderCalendar(); });

    /* ==========================================================================
       9. DAILY RESUME SCREEN
       ========================================================================== */
    function renderResume() {
      const targetDate = getLockedPendingDate() || state.activeDate || getLocalDateStr();
      const rec = state.days[targetDate];
      const container = document.getElementById('resume-container');

      if (!rec) { container.innerHTML = emptyStateIllustration('There are no items here!'); return; }

      const score = computeDayScore(rec);
      rec.score = score;
      const doneTasks = rec.tasks.filter(t => t.done);
      const notDoneTasks = rec.tasks.filter(t => !t.done);
      const totalMinutes = rec.tasks.filter(t => t.hasMinutes).reduce((acc, t) => acc + (t.minutes || 0), 0);

      container.innerHTML = `
        <div class="two-col-grid">
          <div>
            <div class="score-hero-card" style="margin-bottom:18px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span class="badge" style="background:rgba(255,255,255,0.2); color:#fff;">Day ${rec.dayNumber} of 365</span>
                <span class="badge" style="background:rgba(255,255,255,0.2); color:#fff;">Attempt #${state.profile.attemptNumber}</span>
              </div>
              <div style="font-size:24px; font-weight:800; margin-top:10px;">${formatDisplayDate(targetDate)}</div>
              <div style="display:flex; gap:24px; margin-top:12px;">
                <div><div style="font-size:12px; opacity:0.85;">Final Score</div><div style="font-size:28px; font-weight:800;">${score}%</div></div>
                <div><div style="font-size:12px; opacity:0.85;">Minutes Practiced</div><div style="font-size:28px; font-weight:800;">${totalMinutes}m</div></div>
              </div>
            </div>

            <div class="card" style="margin-bottom:18px;">
              <div class="section-title" style="margin-bottom:10px;">Tasks Done (${doneTasks.length})</div>
              ${doneTasks.length ? doneTasks.map(t => `
                <div class="resume-list-item">
                  <span>✅ ${escapeHtml(t.name)}</span>
                  <span class="section-sub">⏰ ${formatTime12h(t.reminderTime)} → Done ${escapeHtml(t.completedAt || 'Recorded')} ${timingNote(t, targetDate)}${t.hasMinutes ? ' • ' + (t.minutes || 0) + 'm' : ''}</span>
                </div>
              `).join('') : '<div class="section-sub">No tasks marked done yet.</div>'}
            </div>

            <div class="card">
              <div class="section-title" style="margin-bottom:10px;">Tasks Not Done (${notDoneTasks.length})</div>
              ${notDoneTasks.length ? notDoneTasks.map(t => `
                <div class="resume-list-item">
                  <span>⏳ ${escapeHtml(t.name)}</span>
                  <span class="section-sub">${escapeHtml(t.categoryName)} • Pending</span>
                </div>
              `).join('') : '<div class="badge badge-green">All tasks 100% completed!</div>'}
            </div>
          </div>

          <div>
            ${(!rec.resumeSubmitted && score < 100 && !rec.restTokenUsed) ? `
              <div class="card" style="margin-bottom:18px; border-color:rgba(139,92,246,0.4);">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                  <div>
                    <div class="section-title" style="color:var(--purple);">Rest Token Protection</div>
                    <div class="section-sub">${state.restTokens.remaining} of 2 remaining this month</div>
                  </div>
                  <button class="btn btn-purple btn-sm" ${state.restTokens.remaining <= 0 ? 'disabled' : ''} onclick="useRestTokenOnDay('${targetDate}')">
                    Use Rest Token
                  </button>
                </div>
              </div>
            ` : ''}

            ${rec.restTokenUsed ? `
              <div class="card" style="margin-bottom:18px; background:var(--purple-soft); border-color:var(--purple);">
                <strong style="color:var(--purple);">🟣 Rest Token Active</strong>
                <p style="font-size:13px; color:var(--text-secondary); margin-top:4px;">Your challenge stays alive today without counting as a 100% day.</p>
              </div>
            ` : ''}

            <div class="card">
              <label class="section-title" for="resume-journal">Nightly Reflection</label>
              <textarea id="resume-journal" class="journal-box"
                placeholder="What did I learn today? What did I miss?"
                ${rec.resumeSubmitted ? 'disabled' : ''}>${escapeHtml(rec.journal || '')}</textarea>
              <div style="margin-top:14px;">
                ${!rec.resumeSubmitted ? `
                  <button class="btn btn-primary btn-full" onclick="submitDailyResume('${targetDate}')">Submit Resume & Lock Day</button>
                ` : `
                  <button class="btn btn-secondary btn-full" disabled>Day Locked ✓</button>
                `}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function useRestTokenOnDay(dateStr) {
      if (state.restTokens.remaining <= 0) { showToast('No Rest Tokens left this month.'); return; }
      const rec = state.days[dateStr];
      if (!rec || rec.resumeSubmitted) return;
      rec.restTokenUsed = true;
      rec.status = 'rest';
      state.restTokens.remaining -= 1;
      state.restTokens.usedDates.push(dateStr);
      saveState();
      showToast('🟣 Rest Token applied! Challenge protected.');
      renderResume();
    }

    function submitDailyResume(dateStr) {
      const rec = state.days[dateStr];
      if (!rec || rec.resumeSubmitted) return;

      const journalEl = document.getElementById('resume-journal');
      rec.journal = journalEl ? journalEl.value.trim() : '';
      rec.score = computeDayScore(rec);
      rec.resumeSubmitted = true;
      rec.submittedAt = new Date().toISOString();

      const todayStr = getLocalDateStr();
      if (rec.score === 100) {
        rec.status = 'complete';
        if (state.profile.currentDay > state.profile.longestStreak) {
          state.profile.longestStreak = state.profile.currentDay;
        }
        if (state.profile.currentDay < 365) state.profile.currentDay += 1;
        saveState();
        showToast('🌟 Day locked at 100%! Challenge continues!');
      } else if (rec.restTokenUsed) {
        rec.status = 'rest';
        saveState();
        showToast('🟣 Rest Token saved your streak!');
      } else {
        rec.status = 'missed';
        const prevDays = Math.max(0, state.profile.currentDay - 1);
        const attemptNum = state.profile.attemptNumber;
        failChallenge(dateStr, `Ended with ${rec.score}% and no Rest Token`);
        showChallengeFailedModal(attemptNum, prevDays, dateStr);
      }

      if (dateStr < todayStr) ensureTodayReady();
      renderResume();
      renderHome();
    }

    function showChallengeFailedModal(attemptNum, daysCompleted, dateBroke) {
      openModal('Challenge Failed', `
        <div style="text-align:center; padding:12px;">
          <div style="font-size:46px; margin-bottom:8px;">💔</div>
          <h3 style="font-size:20px; font-weight:800; color:var(--red); margin-bottom:8px;">Attempt #${attemptNum} Ended</h3>
          <p style="font-size:14px; color:var(--text-secondary); margin-bottom:18px;">
            Your score on ${formatDisplayDate(dateBroke)} was below 100% without a Rest Token.
            You completed <strong>${daysCompleted}</strong> day(s). Your challenge has restarted from <strong>Day 1</strong>.
          </p>
          <button class="btn btn-primary btn-full" onclick="closeModal(); switchTab('home');">Start Day 1 Strong</button>
        </div>
      `);
    }

    /* ==========================================================================
       10. PROGRESS & MENU SCREENS
       ========================================================================== */
    function renderProgress() {
      const container = document.getElementById('progress-container');
      const allDays = Object.values(state.days);
      const todayStr = getLocalDateStr();

      const last7 = allDays.filter(d => diffDays(d.date, todayStr) >= 0 && diffDays(d.date, todayStr) < 7);
      const weeklyScore = last7.length ? Math.round(last7.reduce((s, d) => s + computeDayScore(d), 0) / last7.length) : 0;

      const curMonth = getMonthKey(todayStr);
      const monthDays = allDays.filter(d => getMonthKey(d.date) === curMonth);
      const monthlyScore = monthDays.length ? Math.round(monthDays.reduce((s, d) => s + computeDayScore(d), 0) / monthDays.length) : 0;

      const xp = state.profile.xp || 0;
      const level = Math.floor(xp / 100) + 1;
      const xpInLevel = xp % 100;
      const curStreak = getCurrentStreak();
      const bestStreak = Math.max(state.profile.longestStreak || 0, curStreak);

      const catStats = state.categories.map(cat => {
        let total = 0, done = 0;
        allDays.forEach(d => d.tasks.forEach(t => { if (t.categoryId === cat.id) { total++; if (t.done) done++; } }));
        return { ...cat, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
      });

      const minutesMap = {};
      allDays.forEach(d => d.tasks.forEach(t => { if (t.hasMinutes) minutesMap[t.name] = (minutesMap[t.name] || 0) + (t.minutes || 0); }));

      container.innerHTML = `
        <div class="two-col-grid">
          <div>
            <div class="card" style="margin-bottom:18px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div><div class="section-sub">Current Level</div><div style="font-size:26px; font-weight:800; color:var(--accent);">Level ${level}</div></div>
                <div style="text-align:right;"><div class="section-sub">Total XP</div><div style="font-size:20px; font-weight:700;">⚡ ${xp} XP</div></div>
              </div>
              <div class="progress-bar-track" style="margin-top:12px;"><div class="progress-bar-fill" style="width:${xpInLevel}%;"></div></div>
              <div class="section-sub" style="margin-top:8px;">${100 - xpInLevel} XP to Level ${level + 1}</div>
            </div>

            <div class="streak-metrics" style="grid-template-columns:1fr 1fr;">
              <div class="card"><div class="metric-label">Weekly Score</div><div class="metric-value">${weeklyScore}%</div></div>
              <div class="card"><div class="metric-label">Monthly Score</div><div class="metric-value">${monthlyScore}%</div></div>
              <div class="card"><div class="metric-label">Current Streak</div><div class="metric-value">🔥 ${curStreak}d</div></div>
              <div class="card"><div class="metric-label">Best Streak</div><div class="metric-value">🏆 ${bestStreak}d</div></div>
            </div>
          </div>

          <div>
            <div class="card" style="margin-bottom:18px;">
              <div class="section-title" style="margin-bottom:14px;">Category Completion</div>
              ${catStats.map(c => `
                <div style="margin-bottom:14px;">
                  <div style="display:flex; justify-content:space-between; font-size:13.5px; font-weight:600;">
                    <span>${c.icon} ${escapeHtml(c.name)}</span>
                    <span>${c.pct}% (${c.done}/${c.total})</span>
                  </div>
                  <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${c.pct}%;"></div></div>
                </div>
              `).join('')}
            </div>

            <div class="card">
              <div class="section-title" style="margin-bottom:10px;">Skills Practiced (Minutes)</div>
              ${Object.keys(minutesMap).length ? Object.entries(minutesMap).map(([name, mins]) => `
                <div class="resume-list-item"><span>⏱️ ${escapeHtml(name)}</span><strong>${mins} min</strong></div>
              `).join('') : emptyStateIllustration('No skill minutes logged yet.')}
            </div>
          </div>
        </div>
      `;
    }

    function renderMenu() {
      const container = document.getElementById('menu-container');
      const level = Math.floor((state.profile.xp || 0) / 100) + 1;

      container.innerHTML = `
        <div class="menu-grid">
          <div class="card">
            <div style="display:flex; align-items:center; gap:14px; margin-bottom:18px;">
              <div style="width:54px; height:54px; border-radius:16px; background:var(--accent-gradient); color:#fff; display:flex; align-items:center; justify-content:center; font-size:22px; font-weight:800;">
                ${escapeHtml(state.profile.name.charAt(0).toUpperCase())}
              </div>
              <div>
                <div style="font-size:18px; font-weight:700;">${escapeHtml(state.profile.name)}</div>
                <div class="section-sub">Attempt #${state.profile.attemptNumber} • Day ${state.profile.currentDay} of 365 • Level ${level}</div>
              </div>
            </div>
            <div class="menu-item" onclick="openManageTasksModal()">
              <div class="menu-item-left"><span class="menu-icon">📋</span><span>Manage Tasks & Categories</span></div>
              <span class="section-sub">›</span>
            </div>
            <div class="menu-item" onclick="openApplyTimetableModal()">
              <div class="menu-item-left"><span class="menu-icon">🗓️</span><span>Load My Weekly Timetable</span></div>
              <span class="section-sub">›</span>
            </div>
            <div class="menu-item" onclick="openChallengeLogModal()">
              <div class="menu-item-left"><span class="menu-icon">📜</span><span>Challenge Log</span></div>
              <span class="section-sub">${state.challengeLog.length} past ›</span>
            </div>
            <div class="menu-item" onclick="openRestTokensModal()">
              <div class="menu-item-left"><span class="menu-icon">🟣</span><span>Rest Tokens</span></div>
              <span class="badge badge-purple">${state.restTokens.remaining}/2 left</span>
            </div>
          </div>

          <div class="card">
            <div class="menu-item">
              <div class="menu-item-left"><span class="menu-icon">🌙</span><span>Dark Mode</span></div>
              <label class="switch">
                <input type="checkbox" ${state.settings.darkMode ? 'checked' : ''} onchange="toggleDarkMode(this.checked)" />
                <span class="slider"></span>
              </label>
            </div>
            <div class="menu-item" onclick="openNotificationsModal()">
              <div class="menu-item-left"><span class="menu-icon">🔔</span><span>Reminders & Telegram</span></div>
              <span class="section-sub">›</span>
            </div>
            <div class="menu-item" onclick="exportBackupJSON()">
              <div class="menu-item-left"><span class="menu-icon">⬇️</span><span>Export JSON Backup</span></div>
              <span class="section-sub">Save</span>
            </div>
            <div class="menu-item" onclick="document.getElementById('import-file-input').click()">
              <div class="menu-item-left"><span class="menu-icon">⬆️</span><span>Import JSON Backup</span></div>
              <span class="section-sub">Restore</span>
            </div>
            <div style="margin-top:16px;">
              <button class="btn btn-danger btn-full" onclick="confirmManualRestart()">Restart Challenge (Reset to Day 1)</button>
            </div>
          </div>
        </div>
      `;
    }

    function toggleDarkMode(enabled) {
      state.settings.darkMode = enabled;
      applyTheme();
      saveState();
      renderActiveScreen();
    }

    function applyTheme() {
      state.settings.darkMode = true;
      document.documentElement.setAttribute('data-theme', 'dark');
      if (typeof applyHeroTheme === 'function' && window._sceneIdx !== undefined) applyHeroTheme(window._sceneIdx);
    }

    /* ==========================================================================
       11. MODALS: REST TOKENS, CHALLENGE LOG, TASK CRUD, REMINDERS, BACKUP
       ========================================================================== */
    function openRestTokensModal() {
      const rec = state.days[state.activeDate];
      openModal('Rest Tokens', `
        <div class="card" style="background:var(--purple-soft); border-color:var(--purple); margin-bottom:14px;">
          <div style="font-size:30px; font-weight:800; color:var(--purple);">${state.restTokens.remaining} / 2</div>
          <div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">
            Tokens refill to 2 on the 1st of every month. Unused tokens do not carry over.
          </div>
        </div>
        ${rec && !rec.resumeSubmitted && !rec.restTokenUsed ? `
          <button class="btn btn-purple btn-full" ${state.restTokens.remaining <= 0 ? 'disabled' : ''}
            onclick="useRestTokenOnDay('${state.activeDate}'); closeModal();">
            Use 1 Rest Token for ${formatDisplayDate(state.activeDate)}
          </button>
        ` : `<div class="section-sub">Rest Token already active or day is locked.</div>`}
      `);
    }

    function openChallengeLogModal() {
      const best = Math.max(state.profile.longestStreak || 0, getCurrentStreak());
      openModal('Challenge Log', `
        <div class="streak-metrics" style="grid-template-columns:1fr 1fr; margin-bottom:16px;">
          <div class="metric-pill"><div class="metric-label">Current Attempt</div><div class="metric-value">#${state.profile.attemptNumber} (Day ${state.profile.currentDay})</div></div>
          <div class="metric-pill"><div class="metric-label">Longest Streak Ever</div><div class="metric-value">🏆 ${best}d</div></div>
        </div>
        <div class="section-title" style="font-size:15px; margin-bottom:10px;">Past Attempts</div>
        ${state.challengeLog.length ? state.challengeLog.map(log => `
          <div class="card" style="margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong>Attempt #${log.attemptNumber}</strong>
              <span class="badge badge-red">${log.daysCompleted} days</span>
            </div>
            <div class="section-sub" style="margin-top:4px;">Broke on: ${formatDisplayDate(log.dateBroke)}</div>
            <div class="section-sub">${escapeHtml(log.reason || '')}</div>
          </div>
        `).join('') : emptyStateIllustration('No failed attempts yet!')}
      `);
    }

    const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    function repeatLabel(t) {
      if (t.repeat === 'alternate') return 'Alternate days';
      if (t.repeat === 'weekdays' && Array.isArray(t.days)) {
        if (t.days.length === 7) return 'Daily';
        const set = new Set(t.days);
        if (t.days.length === 5 && [1, 2, 3, 4, 5].every(d => set.has(d))) return 'Mon-Fri';
        return [1, 2, 3, 4, 5, 6, 0].filter(d => set.has(d)).map(d => DAY_NAMES[d]).join(', ');
      }
      return 'Daily';
    }

    function toggleWeekdayPicker() {
      const v = document.getElementById('tf-repeat').value;
      document.getElementById('tf-days-wrap').style.display = v === 'weekdays' ? 'flex' : 'none';
    }

    function openApplyTimetableModal() {
      openModal('Load My Weekly Timetable', `
        <div class="quote-box" style="margin-top:0; margin-bottom:14px;">
          🗓️ This replaces your current task list with your <strong>Mon-Fri college day</strong>, <strong>Saturday skill day</strong> and <strong>Sunday recovery day</strong> routine (wake up 5:00 AM to sleep 10:00 PM).
          <br><br>Today's unsubmitted task list is rebuilt too. Past days and submitted resumes are not touched. Your streak, Rest Tokens and Challenge Log stay as they are.
        </div>
        <div style="display:flex; gap:10px;">
          <button class="btn btn-secondary" style="flex:1;" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" style="flex:1;" onclick="applyWeeklyTimetable()">Load Timetable</button>
        </div>
      `);
    }

    function applyWeeklyTimetable() {
      const todayStr = getLocalDateStr();
      DEFAULT_CATEGORIES.forEach(dc => {
        if (!state.categories.some(c => c.id === dc.id)) state.categories.push(JSON.parse(JSON.stringify(dc)));
      });
      state.tasks = buildTimetableTasks(todayStr);
      const rec = state.days[todayStr];
      if (rec && !rec.resumeSubmitted) {
        const fresh = createDaySnapshot(todayStr, rec.dayNumber);
        rec.tasks = fresh.tasks;
        rec.score = computeDayScore(rec);
      }
      saveState();
      closeModal();
      showToast('Weekly timetable loaded!');
      renderActiveScreen();
    }

    function openManageTasksModal() {
      const sortedTasks = [...state.tasks].sort((a, b) => a.order - b.order);
      const catMap = Object.fromEntries(state.categories.map(c => [c.id, c]));

      openModal('Manage Tasks & Categories', `
        <div class="quote-box" style="margin-top:0; margin-bottom:14px;">
          ℹ️ Changes apply from <strong>tomorrow onward</strong> and never alter today's or past days' records.
        </div>
        <div style="display:flex; gap:10px; margin-bottom:14px;">
          <button class="btn btn-primary btn-sm" style="flex:1;" onclick="openTaskFormModal()">+ Add Task</button>
          <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="openManageCategoriesModal()">Categories (${state.categories.length})</button>
        </div>
        ${sortedTasks.map((t, idx) => {
          const cat = catMap[t.categoryId] || { name: 'General', icon: '📌' };
          return `
            <div class="card" style="padding:12px 14px; margin-bottom:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div>
                  <div style="font-weight:600; font-size:14px;">${escapeHtml(t.name)}</div>
                  <div class="section-sub">${cat.icon} ${escapeHtml(cat.name)} • ⏰ ${formatTime12h(t.reminderTime)} • ${repeatLabel(t)}</div>
                </div>
                <div style="display:flex; gap:4px;">
                  <button class="btn btn-sm btn-secondary" onclick="moveTaskOrder('${t.id}', -1)" ${idx === 0 ? 'disabled' : ''}>↑</button>
                  <button class="btn btn-sm btn-secondary" onclick="moveTaskOrder('${t.id}', 1)" ${idx === sortedTasks.length - 1 ? 'disabled' : ''}>↓</button>
                  <button class="btn btn-sm btn-secondary" onclick="openTaskFormModal('${t.id}')">✎</button>
                  <button class="btn btn-sm btn-danger" onclick="deleteTask('${t.id}')">✕</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      `);
    }

    function moveTaskOrder(taskId, dir) {
      const sorted = [...state.tasks].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex(t => t.id === taskId);
      const swapIdx = idx + dir;
      if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
      const tmp = sorted[idx].order;
      sorted[idx].order = sorted[swapIdx].order;
      sorted[swapIdx].order = tmp;
      saveState();
      openManageTasksModal();
    }

    function deleteTask(taskId) {
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      saveState();
      showToast('Task removed (applies from tomorrow).');
      openManageTasksModal();
    }

    function openTaskFormModal(taskId = null) {
      const existing = taskId ? state.tasks.find(t => t.id === taskId) : null;
      openModal(existing ? 'Edit Task' : 'Add New Task', `
        <form onsubmit="saveTaskForm(event, '${taskId || ''}')">
          <div class="form-group">
            <label class="form-label">Task Name</label>
            <input type="text" id="tf-name" class="form-control" required value="${escapeHtml(existing ? existing.name : '')}" placeholder="e.g., Reading 10 pages" />
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select id="tf-cat" class="form-control">
              ${state.categories.map(c => `<option value="${c.id}" ${existing && existing.categoryId === c.id ? 'selected' : ''}>${c.icon} ${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Scheduled Time</label>
            <input type="time" id="tf-time" class="form-control" value="${existing ? existing.reminderTime : '09:00'}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Repeat Schedule</label>
            <select id="tf-repeat" class="form-control" onchange="toggleWeekdayPicker()">
              <option value="daily" ${!existing || existing.repeat === 'daily' ? 'selected' : ''}>Daily</option>
              <option value="alternate" ${existing && existing.repeat === 'alternate' ? 'selected' : ''}>Alternate Days</option>
              <option value="weekdays" ${existing && existing.repeat === 'weekdays' ? 'selected' : ''}>Selected weekdays</option>
            </select>
            <div id="tf-days-wrap" style="display:${existing && existing.repeat === 'weekdays' ? 'flex' : 'none'}; gap:6px; flex-wrap:wrap; margin-top:10px;">
              ${[1, 2, 3, 4, 5, 6, 0].map(d => `
                <label style="display:inline-flex; align-items:center; gap:5px; padding:6px 11px; border-radius:999px; background:var(--accent-soft); font-size:12.5px; font-weight:600; cursor:pointer;">
                  <input type="checkbox" class="tf-day" value="${d}" ${existing && existing.repeat === 'weekdays' && (existing.days || []).includes(d) ? 'checked' : ''} /> ${DAY_NAMES[d]}
                </label>`).join('')}
            </div>
          </div>
          <div class="form-group" style="display:flex; align-items:center; justify-content:space-between;">
            <label class="form-label" style="margin:0;">Track Minutes / Rounds</label>
            <input type="checkbox" id="tf-minutes" ${existing && existing.hasMinutes ? 'checked' : ''} style="width:18px; height:18px;" />
          </div>
          <div style="display:flex; gap:10px; margin-top:16px;">
            <button type="button" class="btn btn-secondary" style="flex:1;" onclick="closeModal()">Cancel</button>
            <button type="submit" class="btn btn-primary" style="flex:1;">Save Task</button>
          </div>
        </form>
      `);
    }

    function saveTaskForm(e, taskId) {
      e.preventDefault();
      const name = document.getElementById('tf-name').value.trim();
      const categoryId = document.getElementById('tf-cat').value;
      const reminderTime = document.getElementById('tf-time').value;
      const repeat = document.getElementById('tf-repeat').value;
      const hasMinutes = document.getElementById('tf-minutes').checked;
      const pickedDays = [...document.querySelectorAll('.tf-day:checked')].map(x => parseInt(x.value, 10));
      if (repeat === 'weekdays' && !pickedDays.length) { showToast('Pick at least one weekday.'); return; }
      if (!name) return;

      if (taskId) {
        const t = state.tasks.find(x => x.id === taskId);
        if (t) { t.name = name; t.categoryId = categoryId; t.reminderTime = reminderTime; t.repeat = repeat; t.hasMinutes = hasMinutes; if (repeat === 'weekdays') t.days = pickedDays; else delete t.days; }
      } else {
        const maxOrder = state.tasks.reduce((m, t) => Math.max(m, t.order || 0), 0);
        state.tasks.push({
          id: 't_' + Date.now(), name, categoryId, reminderTime, repeat, hasMinutes,
          ...(repeat === 'weekdays' ? { days: pickedDays } : {}),
          anchorDate: addDays(getLocalDateStr(), 1), order: maxOrder + 1
        });
      }
      saveState();
      showToast('Task saved (applies from tomorrow).');
      closeModal();
    }

    function openManageCategoriesModal() {
      openModal('Manage Categories', `
        <form onsubmit="addCategoryForm(event)" style="display:flex; gap:8px; margin-bottom:14px;">
          <input type="text" id="cf-icon" class="form-control" style="width:60px; text-align:center;" value="📌" maxlength="4" />
          <input type="text" id="cf-name" class="form-control" placeholder="New category name" required />
          <button type="submit" class="btn btn-primary btn-sm">Add</button>
        </form>
        ${state.categories.map(c => `
          <div class="card" style="padding:10px 14px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
            <span><strong>${c.icon} ${escapeHtml(c.name)}</strong></span>
            <button class="btn btn-sm btn-danger" onclick="deleteCategory('${c.id}')">Delete</button>
          </div>
        `).join('')}
        <button class="btn btn-secondary btn-full" style="margin-top:8px;" onclick="openManageTasksModal()">Back to Tasks</button>
      `);
    }

    function addCategoryForm(e) {
      e.preventDefault();
      const icon = document.getElementById('cf-icon').value.trim() || '📌';
      const name = document.getElementById('cf-name').value.trim();
      if (!name) return;
      state.categories.push({ id: 'cat_' + Date.now(), name, icon, order: state.categories.length });
      saveState();
      openManageCategoriesModal();
    }

    function deleteCategory(catId) {
      if (state.categories.length <= 1) { showToast('Keep at least one category.'); return; }
      state.categories = state.categories.filter(c => c.id !== catId);
      saveState();
      openManageCategoriesModal();
    }

    function openNotificationsModal() {
      const perm = 'Notification' in window ? Notification.permission : 'unsupported';
      const leadMins = Number(state.settings.whatsappLeadMinutes) || 15;
      openModal('Reminders & WhatsApp', `
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <div><div class="section-title" style="font-size:15px;">Browser Notifications</div><div class="section-sub">Permission: ${perm}</div></div>
            <label class="switch">
              <input type="checkbox" ${state.settings.notificationsEnabled ? 'checked' : ''} onchange="toggleBrowserNotifications(this.checked)" />
              <span class="slider"></span>
            </label>
          </div>
          <button class="btn btn-secondary btn-sm btn-full" onclick="sendTestNotification()">Send Test Notification</button>
        </div>
        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div>
              <div class="section-title" style="font-size:15px;">WhatsApp 15-Min Alerts</div>
              <div class="section-sub">Via CallMeBot (free personal WhatsApp API)</div>
            </div>
            <label class="switch">
              <input type="checkbox" id="wa-enabled" ${state.settings.whatsappEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div style="font-size:12px; color:var(--text-secondary); background:var(--bg-subtle); padding:10px 12px; border-radius:10px; margin-bottom:12px; line-height:1.5;">
            <b>Setup (30 sec):</b><br/>
            1. Save <b>+34 644 59 71 67</b> in contacts as CallMeBot.<br/>
            2. Send <code>I allow callmebot to send me messages</code> to it on WhatsApp.<br/>
            3. Paste your phone &amp; received API key below.
          </div>
          <div class="form-group">
            <label class="form-label">WhatsApp Number (with country code)</label>
            <input type="tel" id="wa-phone" class="form-control" placeholder="+919876543210" value="${escapeHtml(state.settings.whatsappPhone || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">CallMeBot API Key</label>
            <input type="text" id="wa-key" class="form-control" placeholder="e.g. 1234567" value="${escapeHtml(state.settings.whatsappApiKey || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Remind Before Task (minutes)</label>
            <input type="number" id="wa-lead" class="form-control" min="1" max="120" value="${leadMins}" />
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" onclick="saveWhatsAppSettings()">Save WhatsApp</button>
            <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="sendTestWhatsApp()">Send Test</button>
          </div>
        </div>
        <div class="card">
          <div class="section-title" style="font-size:15px; margin-bottom:6px;">Telegram Bot Extension</div>
          <div class="form-group"><label class="form-label">Bot Token</label><input type="text" id="tg-token" class="form-control" value="${escapeHtml(state.settings.telegramBotToken || '')}" /></div>
          <div class="form-group"><label class="form-label">Chat ID</label><input type="text" id="tg-chat" class="form-control" value="${escapeHtml(state.settings.telegramChatId || '')}" /></div>
          <div class="form-group" style="display:flex; justify-content:space-between; align-items:center;">
            <label class="form-label" style="margin:0;">Enable Telegram Reminders</label>
            <input type="checkbox" id="tg-enabled" ${state.settings.telegramEnabled ? 'checked' : ''} style="width:18px; height:18px;" />
          </div>
          <button class="btn btn-primary btn-sm btn-full" onclick="saveTelegramSettings()">Save Telegram Config</button>
        </div>
      `);
    }

    function saveWhatsAppSettings() {
      const phone = document.getElementById('wa-phone').value.trim().replace(/[^\d+]/g, '');
      const apikey = document.getElementById('wa-key').value.trim();
      const lead = Math.max(1, Math.min(120, parseInt(document.getElementById('wa-lead').value, 10) || 15));
      const enabled = document.getElementById('wa-enabled').checked;

      state.settings.whatsappPhone = phone;
      state.settings.whatsappApiKey = apikey;
      state.settings.whatsappLeadMinutes = lead;
      state.settings.whatsappEnabled = enabled;
      saveState();
      checkReminders();
      showToast(enabled ? `WhatsApp alerts saved (${lead} min before)!` : 'WhatsApp settings saved.');
    }

    async function sendTestWhatsApp() {
      const phone = document.getElementById('wa-phone').value.trim().replace(/[^\d+]/g, '');
      const apikey = document.getElementById('wa-key').value.trim();
      if (!phone || !apikey) {
        showToast('Enter WhatsApp number & API key first.');
        return;
      }
      state.settings.whatsappPhone = phone;
      state.settings.whatsappApiKey = apikey;
      saveState();

      showToast('Sending test WhatsApp message...');
      const res = await sendWhatsAppReminder(
        '🔔 *100% Challenge Test*\nWhatsApp 15-min reminder system connected! Ab har task se 15 min pehle alert aayega.',
        { isTest: true }
      );
      if (res.ok) {
        showToast('Test WhatsApp message sent!');
      } else {
        showToast('WhatsApp error: ' + (res.error || 'Failed'));
      }
    }

    async function toggleBrowserNotifications(enabled) {
      if (enabled && 'Notification' in window) {
        const res = await Notification.requestPermission();
        if (res !== 'granted') {
          showToast('Notification permission denied.');
          state.settings.notificationsEnabled = false;
          saveState();
          openNotificationsModal();
          return;
        }
      }
      state.settings.notificationsEnabled = enabled;
      saveState();
      showToast(enabled ? 'Reminders enabled!' : 'Reminders muted.');
    }

    function sendTestNotification() {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('100% Challenge', { body: 'Test reminder! Stay locked in today.', icon: 'assets/icons/icon-192.png' });
        showToast('Notification sent!');
      } else {
        showToast('Enable browser notification permission first.');
      }
    }

    function saveTelegramSettings() {
      state.settings.telegramBotToken = document.getElementById('tg-token').value.trim();
      state.settings.telegramChatId = document.getElementById('tg-chat').value.trim();
      state.settings.telegramEnabled = document.getElementById('tg-enabled').checked;
      saveState();
      showToast('Telegram settings saved.');
      closeModal();
    }

    function confirmManualRestart() {
      openModal('Restart Challenge?', `
        <p style="font-size:14px; color:var(--text-secondary); margin-bottom:18px;">This will reset to Day 1. Are you sure?</p>
        <div style="display:flex; gap:10px;">
          <button class="btn btn-secondary" style="flex:1;" onclick="closeModal()">Cancel</button>
          <button class="btn btn-danger" style="flex:1;" onclick="executeManualRestart()">Yes, Reset to Day 1</button>
        </div>
      `);
    }

    function executeManualRestart() {
      const todayStr = getLocalDateStr();
      const attemptNum = state.profile.attemptNumber;
      failChallenge(todayStr, 'Manual restart by user');
      state.days[todayStr] = createDaySnapshot(todayStr, 1);
      state.activeDate = todayStr;
      selectedStripDate = todayStr;
      saveState();
      closeModal();
      showToast(`Attempt #${attemptNum} logged. Restarted at Day 1.`);
      switchTab('home');
    }

    function exportBackupJSON() {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `100-percent-challenge-backup-${getLocalDateStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported!');
    }

    document.getElementById('import-file-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          if (!parsed.profile || !parsed.tasks || !parsed.days) { showToast('Invalid backup file.'); return; }
          state = migrateState(parsed);
          saveState();
          applyTheme();
          ensureTodayReady();
          showToast('Backup restored successfully!');
          switchTab('home');
        } catch { showToast('Could not parse JSON backup.'); }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    /* ==========================================================================
       12. NAVIGATION, MODAL HELPERS & BOOTSTRAP
       ========================================================================== */
    function switchTab(tab) {
      activeTab = tab;
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.querySelectorAll('.pill-nav-btn').forEach(b => b.classList.remove('active'));
      document.getElementById(`screen-${tab}`).classList.add('active');
      document.querySelector(`.pill-nav-btn[data-tab="${tab}"]`).classList.add('active');
      renderActiveScreen();
    }

    function renderActiveScreen() {
      if (activeTab === 'home') renderHome();
      else if (activeTab === 'calendar') renderCalendar();
      else if (activeTab === 'tasks') renderTasksScreen();
      else if (activeTab === 'resume') renderResume();
      else if (activeTab === 'progress') renderProgress();
      else if (activeTab === 'menu') renderMenu();
    }

    let modalCloseCallback = null;
    function openModal(title, htmlContent, onClose = null) {
      modalCloseCallback = onClose;
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = htmlContent;
      document.getElementById('modal-backdrop').classList.add('open');
    }

    function closeModal() {
      document.getElementById('modal-backdrop').classList.remove('open');
      if (modalCloseCallback) {
        const cb = modalCloseCallback;
        modalCloseCallback = null;
        cb();
      }
    }

    let toastTimer = null;
    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    document.getElementById('btn-bell').addEventListener('click', openNotificationsModal);

    function initApp() {
      loadState();
      applyTheme();
      ensureTodayReady();
      renderHome();
      mountLiveClock();
      checkReminders();

      setInterval(() => {
        const todayStr = getLocalDateStr();
        if (state.activeDate !== todayStr && !getLockedPendingDate()) {
          ensureTodayReady();
          renderActiveScreen();
        }
        checkReminders();
      }, 30000);

      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          ensureTodayReady();
          renderActiveScreen();
          checkReminders();
        }
      });

      if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    }

    initApp();
