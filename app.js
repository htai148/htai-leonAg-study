(() => {
  const LS_CUSTOM_SUBJECTS = "fpt_hub_custom_subjects_v1";
  const LS_MISTAKES = "fpt_hub_mistakes_v1";
  const LS_STARRED = "fpt_hub_starred_v1";
  const LS_HISTORY = "fpt_hub_history_v1";
  const LS_THEME = "fpt_hub_theme_v1";
  const LS_STREAK = "fpt_hub_streak_v1";

  const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100];
  const MAX_FREEZES = 3;

  const state = {
    view: "dashboard", // dashboard | subject | runner | review | guide | mistakes | starred | import
    subjectId: null,
    exam: null, // active exam object
    guide: null, // active study guide object
    runner: null, // { questions, answers, flagged, instantCheck, submitted, secondsLeft, timerId }
    reviewHideAns: false,
    searchQuery: "",
    customSubjects: loadLS(LS_CUSTOM_SUBJECTS, []),
    mistakes: loadLS(LS_MISTAKES, {}), // qid -> question snapshot
    starred: loadLS(LS_STARRED, {}),   // qid -> question snapshot
    history: loadLS(LS_HISTORY, []),   // [{ date, subjectCode, examTitle, score, total, pct }]
    streak: loadLS(LS_STREAK, {
      current: 0,
      best: 0,
      lastVisit: null,
      visitedDates: [],
      frozenDates: [],
      freezes: 0,
      totalVisits: 0,
      lastEvent: null,
    }),
  };

  function loadLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function saveLS(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function getAllSubjects() {
    const builtins = Array.isArray(window.BUILTIN_SUBJECTS) ? window.BUILTIN_SUBJECTS : [];
    const merged = builtins.map((s) => ({ ...s, exams: [...(s.exams || [])], isBuiltin: true }));
    state.customSubjects.forEach((cs) => {
      const existing = merged.find((m) => m.id === cs.id);
      if (existing) {
        existing.exams = [...existing.exams, ...(cs.exams || [])];
      } else {
        merged.push({ ...cs, isBuiltin: false });
      }
    });
    return merged;
  }

  function getSubject(id) {
    return getAllSubjects().find((s) => s.id === id) || null;
  }

  function normPrompt(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function getUniqueSubjectQuestions(subj) {
    const out = [];
    const seen = new Set();
    (subj.exams || []).forEach((e) => {
      (e.questions || []).forEach((q) => {
        const key = normPrompt(q.prompt);
        if (!key || seen.has(key)) return;
        seen.add(key);
        out.push(q);
      });
    });
    return out;
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function formatRichText(txt, allowEmphasis = false) {
    const raw = String(txt || "");
    const tokens = [];
    const hold = (html) => {
      const idx = tokens.length;
      tokens.push(html);
      return `\u0000CODE${idx}\u0000`;
    };

    // 1. Escape HTML first so <, >, &, quotes in Python/HTML snippets are always safe
    let out = esc(raw);

    // 2. Fenced code blocks ```lang?\n...\n```
    out = out.replace(/```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/g, (_, code) =>
      hold(`<pre class="q-code"><code>${code.replace(/\r?\n$/, "")}</code></pre>`)
    );

    // 3. Inline code `...`
    out = out.replace(/`([^`\r\n]+)`/g, (_, code) =>
      hold(`<code class="inline-code">${code}</code>`)
    );

    // 4. Optional emphasis for explanations (**bold** and *italic*)
    if (allowEmphasis) {
      out = out
        .replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*\r\n]+?)\*/g, "<em>$1</em>");
    }

    // 5. Restore protected code tokens
    return out.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  }

  function formatExp(txt) {
    return formatRichText(txt, true);
  }

  function renderMedia(q) {
    let out = "";
    if (q.vi) out += `<div class="q-vi">🇻🇳 ${esc(q.vi)}</div>`;
    if (q.code) out += `<pre class="q-code"><code>${esc(q.code)}</code></pre>`;
    const imgs = Array.isArray(q.images) ? q.images : (q.image ? [q.image] : []);
    if (imgs.length) {
      out += `<div class="q-media-wrap">${imgs.map((src) =>
        `<img class="q-media" src="${esc(src)}" alt="Hình minh họa câu hỏi" loading="lazy" onclick="window.open(this.src,'_blank')" />`
      ).join("")}</div>`;
    }
    return out;
  }

  function toast(msg, duration = 2600) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), duration);
  }

  // ---- DAILY STREAK ENGINE ----
  function localDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function parseLocalDate(key) {
    const [y, m, d] = String(key).split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function addDays(dateObj, delta) {
    const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    d.setDate(d.getDate() + delta);
    return d;
  }

  function diffDays(fromKey, toKey) {
    const a = parseLocalDate(fromKey);
    const b = parseLocalDate(toKey);
    return Math.round((b - a) / 86400000);
  }

  function fmtDateVN(key) {
    const [y, m, d] = String(key).split("-");
    return `${d}/${m}/${y}`;
  }

  function recordDailyVisit() {
    const s = state.streak || {};
    if (!Array.isArray(s.visitedDates)) s.visitedDates = [];
    if (!Array.isArray(s.frozenDates)) s.frozenDates = [];
    if (typeof s.freezes !== "number") s.freezes = 0;

    const today = localDateKey();
    if (s.lastVisit === today) {
      state.streak = s;
      return null;
    }

    let toastMsg = null;
    let freezeEarned = false;

    if (!s.lastVisit) {
      s.current = 1;
      s.best = Math.max(s.best || 0, 1);
      s.lastEvent = { type: "first", date: today, prevStreak: 0, freezeEarned: false, dismissed: false };
      toastMsg = "🔥 Đã điểm danh ngày đầu tiên! Bắt đầu chuỗi học tập nhé Leon!";
    } else {
      const gap = diffDays(s.lastVisit, today);
      if (gap === 1) {
        s.current = (s.current || 0) + 1;
        s.best = Math.max(s.best || 0, s.current);
        if (s.current % 7 === 0 && s.freezes < MAX_FREEZES) {
          s.freezes += 1;
          freezeEarned = true;
        }
        const isMilestone = STREAK_MILESTONES.includes(s.current);
        s.lastEvent = {
          type: isMilestone ? "milestone" : "continued",
          date: today,
          prevStreak: s.current - 1,
          milestone: isMilestone ? s.current : null,
          freezeEarned,
          dismissed: false,
        };
        if (isMilestone) {
          toastMsg = freezeEarned
            ? `🎉 Cột mốc ${s.current} ngày liên tiếp! Tặng +1 Khiên bảo vệ chuỗi 🛡️`
            : `🎉 Chúc mừng cột mốc ${s.current} ngày liên tiếp! Giữ phong độ nhé 🔥`;
        } else {
          toastMsg = `🔥 Điểm danh thành công! Chuỗi ${s.current} ngày liên tiếp!`;
        }
      } else if (gap === 2 && s.freezes > 0) {
        const missedKey = localDateKey(addDays(parseLocalDate(today), -1));
        s.freezes -= 1;
        if (!s.frozenDates.includes(missedKey)) s.frozenDates.push(missedKey);
        s.frozenDates = s.frozenDates.slice(-90);
        s.current = (s.current || 0) + 1;
        s.best = Math.max(s.best || 0, s.current);
        if (s.current % 7 === 0 && s.freezes < MAX_FREEZES) {
          s.freezes += 1;
          freezeEarned = true;
        }
        s.lastEvent = {
          type: "frozen",
          date: today,
          missedDate: missedKey,
          prevStreak: s.current - 1,
          freezeEarned,
          dismissed: false,
        };
        toastMsg = `🛡️ Khiên bảo vệ đã cứu chuỗi hôm qua! Bạn vẫn giữ vững ${s.current} ngày liên tiếp!`;
      } else if (gap > 1) {
        const prev = s.current || 0;
        s.current = 1;
        s.best = Math.max(s.best || 0, 1);
        s.lastEvent = {
          type: "broken",
          date: today,
          prevStreak: prev,
          missedDays: gap - 1,
          freezeEarned: false,
          dismissed: false,
        };
        toastMsg = `🌱 Chào mừng trở lại! Bắt đầu lại chuỗi 1 ngày mới nhé Leon!`;
      } else {
        // Clock moved backwards — keep current streak safe
        s.current = Math.max(s.current || 1, 1);
        s.best = Math.max(s.best || 1, s.current);
      }
    }

    if (!s.visitedDates.includes(today)) s.visitedDates.push(today);
    s.visitedDates = s.visitedDates.slice(-365);
    s.totalVisits = s.visitedDates.length;
    s.lastVisit = today;
    state.streak = s;
    saveLS(LS_STREAK, s);
    return toastMsg;
  }

  function getNextMilestone(cur) {
    return STREAK_MILESTONES.find((m) => m > cur) || (Math.ceil((cur + 1) / 30) * 30);
  }

  function daysToNextFreeze(cur) {
    const rem = 7 - (cur % 7);
    return rem === 0 ? 7 : rem;
  }

  function renderWeekStrip() {
    const s = state.streak;
    const visited = new Set(s.visitedDates || []);
    const frozen = new Set(s.frozenDates || []);
    const now = new Date();
    const todayKey = localDateKey(now);
    // Monday-based current week (T2..CN)
    const dow = (now.getDay() + 6) % 7; // 0=Mon .. 6=Sun
    const monday = addDays(now, -dow);
    const labels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

    return `
      <div class="week-strip" aria-label="Chuỗi 7 ngày tuần này">
        ${labels.map((lb, idx) => {
          const d = addDays(monday, idx);
          const key = localDateKey(d);
          const isToday = key === todayKey;
          const isVisited = visited.has(key);
          const isFrozen = frozen.has(key);
          const isFuture = key > todayKey;
          let cls = "week-day";
          let icon = "·";
          let statusTxt = "Chưa học";
          if (isVisited) { cls += " is-done"; icon = "🔥"; statusTxt = "Đã điểm danh"; }
          else if (isFrozen) { cls += " is-frozen"; icon = "🛡️"; statusTxt = "Bảo vệ bằng Khiên"; }
          else if (isFuture) { cls += " is-future"; icon = ""; statusTxt = "Sắp tới"; }
          if (isToday) cls += " is-today";
          return `
            <div class="${cls}" title="${lb} (${fmtDateVN(key)}): ${statusTxt}">
              <span class="week-dot">${icon}</span>
              <span class="week-lbl">${lb}</span>
            </div>`;
        }).join("")}
      </div>
    `;
  }

  function renderStreakBanner() {
    const s = state.streak;
    const ev = s.lastEvent;
    const today = localDateKey();
    if (!ev || ev.date !== today || ev.dismissed) return "";

    const nextM = getNextMilestone(s.current);
    const toFreeze = daysToNextFreeze(s.current);
    let tone = "is-moss";
    let icon = "🔥";
    let title = `Điểm danh ngày ${s.current} thành công!`;
    let desc = `Còn ${nextM - s.current} ngày nữa chạm mốc ${nextM} ngày · ${s.freezes < MAX_FREEZES ? `còn ${toFreeze} ngày nhận Khiên bảo vệ 🛡️` : `đã đầy ${MAX_FREEZES}/${MAX_FREEZES} Khiên bảo vệ 🛡️`}.`;

    if (ev.type === "milestone") {
      tone = "is-firefly";
      icon = "🎉";
      title = `Chúc mừng cột mốc ${ev.milestone} ngày liên tiếp!`;
      desc = ev.freezeEarned
        ? `Tuyệt đỉnh! Bạn vừa được thưởng +1 Khiên bảo vệ chuỗi (hiện có ${s.freezes}/${MAX_FREEZES} 🛡️).`
        : `Phong độ cực kỳ ổn định! Tiếp tục tiến tới mốc ${nextM} ngày nhé!`;
    } else if (ev.type === "frozen") {
      tone = "is-rain";
      icon = "🛡️";
      title = `Khiên bảo vệ đã cứu chuỗi ${s.current} ngày của bạn!`;
      desc = `Hôm qua (${fmtDateVN(ev.missedDate)}) bạn lỡ nghỉ nên 1 Khiên đã tự kích hoạt (còn ${s.freezes} 🛡️). Hôm nay giữ lửa tiếp nhé!`;
    } else if (ev.type === "broken") {
      tone = "is-blossom";
      icon = "🌱";
      title = ev.prevStreak > 1
        ? `Chuỗi ${ev.prevStreak} ngày vừa tạm dừng (${ev.missedDays} ngày nghỉ)`
        : `Chào mừng bạn quay lại góc học tập!`;
      desc = `Không sao cả — hôm nay đã điểm danh ngày 1 rồi! Duy trì 7 ngày liên tiếp để nhận Khiên bảo vệ 🛡️ cho lần sau nhé.`;
    } else if (ev.type === "first") {
      tone = "is-moss";
      icon = "✨";
      title = `Đã kích hoạt chuỗi ngày học tập! (Ngày 1)`;
      desc = `Mỗi ngày mở web là tự động điểm danh · Đạt 7 ngày liên tiếp sẽ được tặng Khiên bảo vệ chuỗi 🛡️.`;
    }

    return `
      <div class="streak-banner ${tone}" id="streakBanner">
        <div class="streak-banner-icon" aria-hidden="true">${icon}</div>
        <div class="streak-banner-text">
          <div class="streak-banner-title">${title}</div>
          <div class="streak-banner-desc">${desc}</div>
        </div>
        <div class="streak-banner-actions">
          <button class="btn btn-sm" id="bannerOpenStreakBtn" type="button">Lịch 28 ngày</button>
          <button class="icon-btn streak-dismiss-btn" id="dismissStreakBanner" type="button" title="Ẩn thông báo hôm nay">✕</button>
        </div>
      </div>
    `;
  }

  function openStreakModal() {
    const modal = document.getElementById("streakModal");
    const body = document.getElementById("streakModalBody");
    if (!modal || !body) return;

    const s = state.streak;
    const visited = new Set(s.visitedDates || []);
    const frozen = new Set(s.frozenDates || []);
    const now = new Date();
    const todayKey = localDateKey(now);

    // Build 28-day heatmap (last 28 days ending today, oldest -> newest)
    const cells = [];
    for (let i = 27; i >= 0; i--) {
      const d = addDays(now, -i);
      const key = localDateKey(d);
      const isToday = key === todayKey;
      const isVisited = visited.has(key);
      const isFrozen = frozen.has(key);
      let cls = "hm-cell";
      let statusTxt = "Nghỉ";
      if (isVisited) { cls += " is-done"; statusTxt = "Đã truy cập 🔥"; }
      else if (isFrozen) { cls += " is-frozen"; statusTxt = "Bảo vệ bằng Khiên 🛡️"; }
      if (isToday) cls += " is-today";
      cells.push(`
        <div class="${cls}" title="${fmtDateVN(key)} — ${statusTxt}">
          <span class="hm-day mono">${d.getDate()}</span>
        </div>
      `);
    }

    const toFreeze = daysToNextFreeze(s.current);
    const freezePct = Math.round(((7 - toFreeze) / 7) * 100);
    const nextM = getNextMilestone(s.current);

    body.innerHTML = `
      <div class="streak-kpi-grid">
        <div class="streak-kpi is-fire">
          <div class="streak-kpi-val mono">🔥 ${s.current}</div>
          <div class="streak-kpi-lbl">Chuỗi hiện tại</div>
        </div>
        <div class="streak-kpi">
          <div class="streak-kpi-val mono">🏆 ${s.best}</div>
          <div class="streak-kpi-lbl">Kỷ lục dài nhất</div>
        </div>
        <div class="streak-kpi">
          <div class="streak-kpi-val mono">📅 ${s.totalVisits}</div>
          <div class="streak-kpi-lbl">Tổng ngày học</div>
        </div>
        <div class="streak-kpi is-shield">
          <div class="streak-kpi-val mono">🛡️ ${s.freezes}/${MAX_FREEZES}</div>
          <div class="streak-kpi-lbl">Khiên bảo vệ</div>
        </div>
      </div>

      <div class="streak-shield-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:0.84rem;font-weight:600;">
          <span>🛡️ Tiến độ nhận Khiên bảo vệ tiếp theo</span>
          <span class="mono" style="color:var(--moss);">${s.freezes >= MAX_FREEZES ? "Đã đầy kho (3/3)" : `Còn ${toFreeze} ngày`}</span>
        </div>
        <div class="progress-track" style="margin-top:8px;">
          <div class="progress-fill" style="width:${s.freezes >= MAX_FREEZES ? 100 : freezePct}%;"></div>
        </div>
        <div style="font-size:0.78rem;color:var(--ink-soft);margin-top:6px;">
          Mỗi <strong>7 ngày liên tiếp</strong> nhận 1 Khiên (tối đa ${MAX_FREEZES}). Nếu lỡ nghỉ 1 ngày, Khiên tự kích hoạt giữ chuỗi! Mốc tiếp theo: <strong>${nextM} ngày</strong>.
        </div>
      </div>

      <div class="streak-hm-section">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <strong style="font-size:0.9rem;">Lịch quan sát 28 ngày gần nhất</strong>
          <div class="hm-legend">
            <span><i class="hm-swatch is-done"></i> Đã vào</span>
            <span><i class="hm-swatch is-frozen"></i> Khiên</span>
            <span><i class="hm-swatch"></i> Nghỉ</span>
          </div>
        </div>
        <div class="hm-grid">${cells.join("")}</div>
      </div>
    `;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeStreakModal() {
    const modal = document.getElementById("streakModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function clearTimer() {
    if (state.runner && state.runner.timerId) {
      clearInterval(state.runner.timerId);
      state.runner.timerId = null;
    }
  }

  function applyTheme(dark) {
    document.body.classList.toggle("dark", dark);
    saveLS(LS_THEME, dark ? "dark" : "light");
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = dark ? "☀️" : "🌙";
  }

  function renderSidebar() {
    document.getElementById("navMistakeCount").textContent = Object.keys(state.mistakes).length;
    document.getElementById("navStarCount").textContent = Object.keys(state.starred).length;
    const topStreak = document.getElementById("topStreakCount");
    if (topStreak) topStreak.textContent = state.streak ? state.streak.current : 0;

    document.querySelectorAll(".nav-pill-btn[data-view]").forEach((btn) => {
      const isHome = btn.dataset.view === "dashboard" && (state.view === "dashboard" || state.view === "subject" || state.view === "runner" || state.view === "review" || state.view === "guide");
      btn.classList.toggle("active", isHome || btn.dataset.view === state.view);
    });
  }

  function closeMobileSidebar() {}

  function navigate(view) {
    clearTimer();
    state.view = view;
    state.searchQuery = "";
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openSubject(id) {
    clearTimer();
    state.subjectId = id;
    state.view = "subject";
    state.searchQuery = "";
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function startExam(subjectId, exam, instantCheck = true) {
    clearTimer();
    state.subjectId = subjectId;
    state.exam = exam;
    state.view = "runner";
    const mins = exam.durationMinutes || 60;
    state.runner = {
      questions: exam.questions || [],
      answers: {},
      flagged: new Set(),
      instantCheck,
      submitted: false,
      secondsLeft: mins * 60,
      timerId: null,
    };
    state.runner.timerId = setInterval(() => {
      if (!state.runner || state.runner.submitted) return;
      state.runner.secondsLeft = Math.max(0, state.runner.secondsLeft - 1);
      const tEl = document.getElementById("timerDisplay");
      if (tEl) tEl.textContent = fmtTime(state.runner.secondsLeft);
      if (state.runner.secondsLeft === 0) {
        submitExam();
      }
    }, 1000);
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function startReview(subjectId, exam) {
    clearTimer();
    state.subjectId = subjectId;
    state.exam = exam;
    state.reviewHideAns = false;
    state.searchQuery = "";
    state.view = "review";
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function openGuide(subjectId, guide) {
    clearTimer();
    state.subjectId = subjectId;
    state.guide = guide;
    state.view = "guide";
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function fmtTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function toggleStar(q, subjectCode) {
    if (state.starred[q.id]) {
      delete state.starred[q.id];
      toast("Đã bỏ lưu câu hỏi");
    } else {
      state.starred[q.id] = { ...q, subjectCode: subjectCode || q.subjectCode || "" };
      toast("Đã lưu vào mục ⭐ Câu đã lưu");
    }
    saveLS(LS_STARRED, state.starred);
    renderSidebar();
  }

  function recordMistake(q, subjectCode) {
    state.mistakes[q.id] = { ...q, subjectCode: subjectCode || q.subjectCode || "" };
    saveLS(LS_MISTAKES, state.mistakes);
  }

  function submitExam() {
    if (!state.runner || state.runner.submitted) return;
    clearTimer();
    state.runner.submitted = true;
    const subj = getSubject(state.subjectId);
    const subjCode = subj ? subj.code : "CUSTOM";

    let correct = 0;
    state.runner.questions.forEach((q) => {
      const chosen = state.runner.answers[q.id];
      const ok = chosen && (q.correctOptionIds || []).includes(chosen);
      if (ok) correct++;
      else if (chosen) recordMistake(q, subjCode);
    });

    const total = state.runner.questions.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    state.history.unshift({
      date: new Date().toLocaleString("vi-VN"),
      subjectCode: subjCode,
      examTitle: state.exam.title,
      score: correct,
      total,
      pct,
    });
    state.history = state.history.slice(0, 30);
    saveLS(LS_HISTORY, state.history);
    toast(`Đã nộp bài: ${correct}/${total} (${pct}%)`);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---- VIEWS ----
  function renderDashboard(root) {
    const subjects = getAllSubjects();
    const totalExams = subjects.reduce((s, x) => s + x.exams.length, 0);
    const totalQs = subjects.reduce((s, x) => s + (x.uniqueCount || getUniqueSubjectQuestions(x).length), 0);
    const mistakeCount = Object.keys(state.mistakes).length;
    const avgScore = state.history.length
      ? Math.round(state.history.reduce((s, h) => s + h.pct, 0) / state.history.length)
      : 0;
    const goalPct = Math.min(100, Math.round((state.history.length / 5) * 100));
    const badgeTones = ["badge-moss", "badge-rain", "badge-firefly", "badge-blossom"];

    const headline = mistakeCount > 0
      ? `Còn ${mistakeCount} câu cần nhớ — ôn nhẹ chút rồi nghỉ nhé 🌿`
      : `Hôm nay ôn nhẹ 1 đề SWT301, mai tự tin vào phòng thi 🍮`;

    root.innerHTML = `
      ${renderStreakBanner()}

      <section class="hero-grid">
        <div class="cozy-card hero-main">
          <div>
            <h1 class="hero-title">${headline}</h1>
            <p class="hero-sub">${totalQs.toLocaleString("vi-VN")} câu hỏi duy nhất · ${totalExams} bộ đề sẵn sàng · Lưu tiến độ tự động</p>
          </div>

          <div class="mini-stats-row">
            <span class="mini-pill">📚 <span class="mono">${totalExams}</span> bộ đề</span>
            <span class="mini-pill">✅ Điểm TB <span class="mono">${avgScore}%</span></span>
            <span class="mini-pill">📕 <span class="mono">${mistakeCount}</span> câu sai</span>
          </div>

          <div class="btn-row">
            <button class="btn btn-primary" id="heroStartBtn">▶ Bắt đầu ôn ngay</button>
            <button class="btn" id="heroMistakeBtn">📕 Sổ tay câu sai</button>
            <button class="btn" id="dashImportBtn" title="Thêm môn học hoặc Import đề">➕ Thêm môn</button>
          </div>
        </div>

        <div class="cozy-card firefly-card" id="fireflyStreakCard" style="cursor:pointer;" title="Bấm để xem lịch quan sát 28 ngày">
          <div class="firefly-dots">
            <span class="firefly-dot" style="top:18%;right:16%;animation-delay:0s;"></span>
            <span class="firefly-dot" style="top:46%;right:28%;animation-delay:1.1s;width:6px;height:6px;"></span>
            <span class="firefly-dot" style="bottom:22%;right:12%;animation-delay:2.2s;"></span>
          </div>
          <div class="firefly-head">
            <span class="badge badge-firefly">🔥 Chuỗi học tập</span>
            <span class="mono" style="font-size:0.78rem;color:var(--ink-soft);">🛡️ ${state.streak.freezes}/${MAX_FREEZES} khiên</span>
          </div>
          <div>
            <div class="firefly-num mono">${state.streak.current} <span style="font-size:0.9rem;font-weight:600;color:var(--ink-soft);">ngày liên tiếp</span></div>
            <div style="font-size:0.8rem;color:var(--ink-soft);margin-top:3px;">🏆 Kỷ lục ${state.streak.best} ngày · ✨ ${state.history.length} đề đã luyện</div>
          </div>
          ${renderWeekStrip()}
          <div class="firefly-foot">
            <span style="font-size:0.78rem;color:var(--ink-soft);">Mục tiêu tuần: ${Math.min(state.history.length, 5)}/5 đề</span>
            <span style="font-size:0.78rem;font-weight:700;color:var(--moss);">Lịch 28 ngày →</span>
          </div>
        </div>
      </section>

      <div class="section-bar">
        <h2 class="section-title">Môn học của bạn (${subjects.length})</h2>
      </div>

      <div class="grid-2" id="subjectCards">
        ${subjects.map((s, idx) => {
          const qc = s.uniqueCount || getUniqueSubjectQuestions(s).length;
          const tone = badgeTones[idx % badgeTones.length];
          return `
            <div class="subject-card" data-open-subj="${esc(s.id)}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span class="badge ${tone} mono">${esc(s.code)}</span>
                <span class="badge badge-muted">${esc(s.semester || "Tự chọn")}</span>
              </div>
              <h3 style="margin:0;font-size:1.12rem;font-weight:700;">${esc(s.name)}</h3>
              <p style="margin:0;font-size:0.86rem;color:var(--ink-soft);flex:1;">${esc(s.description || "")}</p>
              <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--sage-border);font-size:0.84rem;color:var(--ink-soft);">
                <span><strong class="mono">${s.exams.length}</strong> bộ đề · <strong class="mono">${qc}</strong> câu</span>
                <span style="color:var(--moss);font-weight:700;">Vào ôn →</span>
              </div>
            </div>`;
        }).join("")}
      </div>

      ${state.history.length ? `
        <div class="section-bar" style="margin-top:28px;">
          <h2 class="section-title">Lịch sử luyện đề gần đây</h2>
        </div>
        <div class="cozy-card" style="padding:0;overflow:hidden;">
          ${state.history.slice(0, 6).map((h) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 20px;border-bottom:1px solid var(--sage-border);font-size:0.88rem;">
              <div>
                <span class="badge badge-moss mono" style="margin-right:6px;">${esc(h.subjectCode)}</span>
                <strong>${esc(h.examTitle)}</strong>
                <div style="font-size:0.78rem;color:var(--ink-soft);margin-top:2px;">${esc(h.date)}</div>
              </div>
              <span class="badge mono ${h.pct >= 70 ? "badge-moss" : "badge-blossom"}">${h.score}/${h.total} (${h.pct}%)</span>
            </div>`).join("")}
        </div>` : ""}
    `;

    document.getElementById("heroStartBtn").onclick = () => {
      if (subjects.length) openSubject(subjects[0].id);
      else navigate("import");
    };
    document.getElementById("heroMistakeBtn").onclick = () => navigate("mistakes");
    document.getElementById("dashImportBtn").onclick = () => navigate("import");
    const fireflyCard = document.getElementById("fireflyStreakCard");
    if (fireflyCard) fireflyCard.onclick = () => openStreakModal();
    const bannerOpenBtn = document.getElementById("bannerOpenStreakBtn");
    if (bannerOpenBtn) bannerOpenBtn.onclick = () => openStreakModal();
    const dismissBtn = document.getElementById("dismissStreakBanner");
    if (dismissBtn) {
      dismissBtn.onclick = () => {
        if (state.streak && state.streak.lastEvent) {
          state.streak.lastEvent.dismissed = true;
          saveLS(LS_STREAK, state.streak);
        }
        const b = document.getElementById("streakBanner");
        if (b) b.remove();
      };
    }
    root.querySelectorAll("[data-open-subj]").forEach((el) => {
      el.onclick = () => openSubject(el.dataset.openSubj);
    });
  }

  function renderSubject(root) {
    const subj = getSubject(state.subjectId);
    if (!subj) return navigate("dashboard");

    const allSubjQs = getUniqueSubjectQuestions(subj);
    const indexedExams = subj.exams.map((ex, idx) => ({ ex, idx }));
    const realExams = indexedExams.filter(({ ex }) => ex.category === "real");
    const practiceExams = indexedExams.filter(({ ex }) => ex.category !== "real");
    const guides = Array.isArray(subj.guides) ? subj.guides : [];

    const renderExamRow = ({ ex, idx }) => `
      <div class="exam-row">
        <div class="exam-info">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="badge ${ex.category === "real" ? "badge-moss" : "badge-rain"}">${ex.category === "real" ? "🎯 Đề thật" : "📚 Luyện tập"}</span>
            <h3 style="margin:0;">${esc(ex.title)}</h3>
          </div>
          <p>${ex.category !== "real" && ex.description ? `${esc(ex.description)} · ` : ""}<strong>${ex.questions.length} câu</strong> · ${ex.durationMinutes || 60} phút</p>
        </div>
        <div class="exam-actions">
          <button class="btn" data-rev="${idx}">📖 Ôn đáp án</button>
          <button class="btn btn-primary" data-run="${idx}">⏱️ Thi thử</button>
        </div>
      </div>`;

    root.innerHTML = `
      <div class="page-header">
        <div>
          <button class="btn-ghost" id="backDash" style="margin-bottom:8px;">← Tổng quan</button>
          <h1 class="page-title">${esc(subj.code)} — ${esc(subj.name)}</h1>
          <p class="page-sub">${esc(subj.description || "")}</p>
        </div>
        <div class="exam-actions">
          <button class="btn btn-primary" id="btnRandomExam">🎲 Thi thử ngẫu nhiên 60 câu</button>
          <button class="btn" id="btnReviewAll">📖 Xem toàn bộ (${allSubjQs.length} câu)</button>
        </div>
      </div>

      ${guides.length ? `
        <div class="section-bar" style="margin-top:8px;">
          <h2 class="section-title">📖 Tài liệu &amp; Hệ thống kiến thức (${guides.length})</h2>
          <span class="badge badge-firefly">Tóm tắt song ngữ theo Module</span>
        </div>
        <div id="guideList" style="margin-bottom:26px;">
          ${guides.map((g, gi) => `
            <div class="exam-row">
              <div class="exam-info">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                  <span class="badge badge-firefly">${esc(g.badge || "📖 Lý thuyết")}</span>
                  <h3 style="margin:0;">${esc(g.title)}</h3>
                </div>
                <p>${esc(g.summary || "")}</p>
              </div>
              <div class="exam-actions">
                <button class="btn btn-primary" data-guide="${gi}">📖 Đọc tài liệu</button>
              </div>
            </div>`).join("")}
        </div>` : ""}

      <div class="section-bar" style="margin-top:8px;">
        <h2 class="section-title">🎯 Đề Thi Thật (${realExams.length})</h2>
        <span class="badge badge-moss">Đề thi chính thức các kỳ trước</span>
      </div>
      <div id="realExamList" style="margin-bottom:26px;">
        ${realExams.length ? realExams.map(renderExamRow).join("") : `<div class="cozy-card" style="color:var(--ink-soft);font-size:0.9rem;">Chưa có đề thi thật cho môn này. Bạn có thể tự thêm qua mục <strong>Quản lý &amp; Import</strong> hoặc gửi folder ảnh chụp cho trợ lý!</div>`}
      </div>

      <div class="section-bar">
        <h2 class="section-title">📚 Đề Luyện Tập &amp; Nguồn Tham Khảo (${practiceExams.length})</h2>
        <span class="badge badge-rain">Rào câu lạ &amp; đối chiếu nguồn công khai</span>
      </div>
      <div id="practiceExamList">
        ${practiceExams.length ? practiceExams.map(renderExamRow).join("") : `<div class="cozy-card" style="color:var(--ink-soft);font-size:0.9rem;">Chưa có đề luyện tập nào.</div>`}
      </div>
    `;

    document.getElementById("backDash").onclick = () => navigate("dashboard");
    document.getElementById("btnRandomExam").onclick = () => {
      const pool = [...allSubjQs];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const picked = pool.slice(0, Math.min(60, pool.length));
      startExam(subj.id, {
        id: "random-" + Date.now(),
        title: `${subj.code} — Đề thi thử ngẫu nhiên (${picked.length} câu)`,
        durationMinutes: 60,
        questions: picked,
      }, false);
    };
    document.getElementById("btnReviewAll").onclick = () => {
      startReview(subj.id, {
        id: "all-" + subj.id,
        title: `${subj.code} — Toàn bộ ngân hàng câu hỏi`,
        questions: allSubjQs,
      });
    };

    root.querySelectorAll("[data-rev]").forEach((b) => {
      b.onclick = () => startReview(subj.id, subj.exams[Number(b.dataset.rev)]);
    });
    root.querySelectorAll("[data-run]").forEach((b) => {
      b.onclick = () => startExam(subj.id, subj.exams[Number(b.dataset.run)], true);
    });
    root.querySelectorAll("[data-guide]").forEach((b) => {
      b.onclick = () => openGuide(subj.id, guides[Number(b.dataset.guide)]);
    });
  }

  function renderGuide(root) {
    const g = state.guide;
    const subj = getSubject(state.subjectId);
    if (!g) return openSubject(state.subjectId);
    const quizQs = g.quiz && Array.isArray(g.quiz.questions) ? g.quiz.questions : [];
    if (!g._quizAnswers) g._quizAnswers = {};

    const renderInlineQuiz = () => {
      if (!quizQs.length) return "";
      let done = 0, ok = 0;
      quizQs.forEach((q) => {
        if (g._quizAnswers[q.id]) {
          done++;
          if ((q.correctOptionIds || []).includes(g._quizAnswers[q.id])) ok++;
        }
      });
      const pct = done ? Math.round((ok / done) * 100) : 0;
      const grade10 = quizQs.length ? ((ok / quizQs.length) * 10).toFixed(1) : "0.0";

      return `
        <section id="guideQuizSection" style="margin-top:28px;">
          <div class="section-bar">
            <h2 class="section-title">📝 ${esc(g.quiz.title || "Kiểm tra nhanh sau bài đọc")} (${quizQs.length} câu)</h2>
            <div class="exam-actions">
              <span class="badge badge-moss mono">Đúng ${ok}/${done} (${pct}%) · Thang 10: ${grade10}</span>
              <button class="btn" id="btnGuideQuizReset">🔄 Làm lại</button>
              <button class="btn btn-primary" id="btnGuideQuizFull">⏱️ Thi tính giờ (${g.quiz.durationMinutes || 30}p)</button>
            </div>
          </div>
          ${quizQs.map((q, idx) => {
            const chosen = g._quizAnswers[q.id];
            const isStar = Boolean(state.starred[q.id]);
            return `
              <article class="q-card">
                <div class="q-head">
                  <span class="q-num">Câu ${idx + 1}</span>
                  <button class="btn-ghost" data-gqstar="${idx}" style="margin-left:auto;${isStar ? "border-color:var(--firefly);color:var(--firefly);" : ""}">${isStar ? "⭐ Đã lưu" : "☆ Lưu"}</button>
                </div>
                <div class="q-prompt">${formatRichText(q.prompt)}</div>
                ${renderMedia(q)}
                <div class="opt-list">
                  ${(q.options || []).map((o) => {
                    const isCorrect = (q.correctOptionIds || []).includes(o.id);
                    let cls = "opt-btn";
                    if (chosen) {
                      if (isCorrect) cls += " correct";
                      else if (chosen === o.id) cls += " wrong";
                    }
                    return `<button class="${cls}" data-gqid="${esc(q.id)}" data-goid="${esc(o.id)}"><strong>${esc(o.id)}.</strong> ${formatRichText(o.text)}</button>`;
                  }).join("")}
                </div>
                ${chosen && q.explanation ? `<div class="exp-box">💡 ${formatExp(q.explanation)}</div>` : ""}
              </article>`;
          }).join("")}
        </section>`;
    };

    root.innerHTML = `
      <div class="page-header">
        <div>
          <button class="btn-ghost" id="btnGuideBack" style="margin-bottom:8px;">← Quay lại môn</button>
          <h1 class="page-title">${esc(g.title)}</h1>
          <p class="page-sub">${esc(g.summary || "")}</p>
        </div>
        <div class="exam-actions">
          ${quizQs.length ? `<button class="btn btn-primary" id="btnJumpQuiz">📝 Xuống làm kiểm tra (${quizQs.length} câu)</button>` : ""}
          <button class="btn" id="btnGuidePrint">🖨️ In / Lưu PDF</button>
        </div>
      </div>
      <article class="cozy-card guide-body">
        ${g.html}
      </article>
      ${renderInlineQuiz()}
    `;

    document.getElementById("btnGuideBack").onclick = () => openSubject(state.subjectId);
    document.getElementById("btnGuidePrint").onclick = () => window.print();
    const jumpBtn = document.getElementById("btnJumpQuiz");
    if (jumpBtn) jumpBtn.onclick = () => document.getElementById("guideQuizSection")?.scrollIntoView({ behavior: "smooth" });

    const resetBtn = document.getElementById("btnGuideQuizReset");
    if (resetBtn) resetBtn.onclick = () => { g._quizAnswers = {}; render(); };

    const fullBtn = document.getElementById("btnGuideQuizFull");
    if (fullBtn) {
      fullBtn.onclick = () => startExam(state.subjectId, {
        id: g.id + "-exam",
        title: g.quiz.title || g.title,
        durationMinutes: g.quiz.durationMinutes || 30,
        questions: quizQs,
      }, false);
    }

    root.querySelectorAll("[data-gqstar]").forEach((b) => {
      b.onclick = () => {
        toggleStar(quizQs[Number(b.dataset.gqstar)], subj ? subj.code : "");
        render();
      };
    });

    root.querySelectorAll(".opt-btn[data-gqid]").forEach((b) => {
      b.onclick = () => {
        const qid = b.dataset.gqid;
        const oid = b.dataset.goid;
        if (g._quizAnswers[qid]) return;
        g._quizAnswers[qid] = oid;
        const q = quizQs.find((x) => x.id === qid);
        if (q && !(q.correctOptionIds || []).includes(oid)) {
          recordMistake(q, subj ? subj.code : "");
        }
        render();
      };
    });
  }

  function renderRunner(root) {
    const r = state.runner;
    const subj = getSubject(state.subjectId);
    const subjCode = subj ? subj.code : "CUSTOM";
    const answeredCount = Object.keys(r.answers).length;
    const total = r.questions.length;

    let scoreBanner = "";
    if (r.submitted) {
      let ok = 0;
      r.questions.forEach((q) => {
        if ((q.correctOptionIds || []).includes(r.answers[q.id])) ok++;
      });
      const pct = total ? Math.round((ok / total) * 100) : 0;
      scoreBanner = `
        <div class="card" style="margin-bottom:18px;border-color:${pct >= 70 ? "var(--ok-border)" : "var(--err-border)"};background:${pct >= 70 ? "var(--ok-bg)" : "var(--err-bg)"};">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
            <div>
              <h2 style="margin:0 0 4px;">Kết quả: ${ok} / ${total} câu đúng (${pct}%)</h2>
              <div style="font-size:0.9rem;">${pct >= 70 ? "🎉 Chúc mừng! Bạn đã đạt ngưỡng qua môn (≥70%)." : "💪 Cố lên! Các câu làm sai đã được tự động lưu vào Sổ tay câu sai để bạn ôn lại."}</div>
            </div>
            <div class="exam-actions">
              <button class="btn" id="btnRetryExam">🔄 Làm lại</button>
              <button class="btn btn-primary" id="btnExitExam">← Quay lại môn</button>
            </div>
          </div>
        </div>`;
    }

    root.innerHTML = `
      <div class="runner-bar">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <button class="btn-ghost" id="btnBackSubj">← Thoát</button>
          <h1 class="runner-title">${esc(state.exam.title)}</h1>
          <span class="badge badge-muted">${answeredCount}/${total} câu</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <label style="font-size:0.82rem;display:flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="chkInstant" ${r.instantCheck ? "checked" : ""} ${r.submitted ? "disabled" : ""} />
            Chấm ngay từng câu
          </label>
          <span class="timer" id="timerDisplay">⏱️ ${fmtTime(r.secondsLeft)}</span>
          ${r.submitted ? "" : `<button class="btn btn-primary" id="btnSubmitExam">Nộp bài</button>`}
        </div>
      </div>

      ${scoreBanner}

      <div class="nav-grid">
        ${r.questions.map((q, idx) => {
          const ans = r.answers[q.id];
          let cls = "q-dot";
          if (r.submitted || (r.instantCheck && ans)) {
            if (ans && (q.correctOptionIds || []).includes(ans)) cls += " ok";
            else if (ans) cls += " err";
          } else if (ans) {
            cls += " done";
          }
          if (r.flagged.has(q.id)) cls += " flagged";
          return `<button class="${cls}" data-jump="rq-${idx}">${idx + 1}</button>`;
        }).join("")}
      </div>

      <div id="runnerQs">
        ${r.questions.map((q, idx) => {
          const chosen = r.answers[q.id];
          const reveal = r.submitted || (r.instantCheck && Boolean(chosen));
          const isStar = Boolean(state.starred[q.id]);
          const isFlag = r.flagged.has(q.id);
          return `
            <article class="q-card" id="rq-${idx}">
              <div class="q-head">
                <span class="q-num">Câu ${idx + 1}</span>
                <div style="margin-left:auto;display:flex;gap:6px;">
                  <button class="btn-ghost" data-flag="${esc(q.id)}" style="${isFlag ? "border-color:#f59e0b;color:#f59e0b;" : ""}">🚩 ${isFlag ? "Đã cắm cờ" : "Cắm cờ"}</button>
                  <button class="btn-ghost" data-star="${idx}" style="${isStar ? "border-color:#f59e0b;color:#f59e0b;" : ""}">${isStar ? "⭐ Đã lưu" : "☆ Lưu"}</button>
                </div>
              </div>
              <div class="q-prompt">${formatRichText(q.prompt)}</div>
              ${renderMedia(q)}
              <div class="opt-list">
                ${(q.options || []).map((o) => {
                  const isCorrect = (q.correctOptionIds || []).includes(o.id);
                  let cls = "opt-btn";
                  if (reveal) {
                    if (isCorrect) cls += " correct";
                    else if (chosen === o.id) cls += " wrong";
                  } else if (chosen === o.id) {
                    cls += " selected";
                  }
                  return `<button class="${cls}" data-qid="${esc(q.id)}" data-oid="${esc(o.id)}"><strong>${esc(o.id)}.</strong> ${formatRichText(o.text)}</button>`;
                }).join("")}
              </div>
              ${reveal && q.explanation ? `<div class="exp-box">💡 ${formatExp(q.explanation)}</div>` : ""}
            </article>`;
        }).join("")}
      </div>
    `;

    document.getElementById("btnBackSubj").onclick = () => openSubject(state.subjectId);
    const chk = document.getElementById("chkInstant");
    if (chk) chk.onchange = () => { r.instantCheck = chk.checked; render(); };
    const subBtn = document.getElementById("btnSubmitExam");
    if (subBtn) subBtn.onclick = () => submitExam();
    const retryBtn = document.getElementById("btnRetryExam");
    if (retryBtn) retryBtn.onclick = () => startExam(state.subjectId, state.exam, r.instantCheck);
    const exitBtn = document.getElementById("btnExitExam");
    if (exitBtn) exitBtn.onclick = () => openSubject(state.subjectId);

    root.querySelectorAll("[data-jump]").forEach((b) => {
      b.onclick = () => document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: "smooth" });
    });
    root.querySelectorAll("[data-flag]").forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.flag;
        if (r.flagged.has(id)) r.flagged.delete(id);
        else r.flagged.add(id);
        render();
      };
    });
    root.querySelectorAll("[data-star]").forEach((b) => {
      b.onclick = () => {
        toggleStar(r.questions[Number(b.dataset.star)], subjCode);
        render();
      };
    });
    root.querySelectorAll(".opt-btn[data-qid]").forEach((b) => {
      b.onclick = () => {
        if (r.submitted) return;
        const qid = b.dataset.qid;
        const oid = b.dataset.oid;
        if (r.instantCheck && r.answers[qid]) return;
        r.answers[qid] = oid;
        if (r.instantCheck) {
          const q = r.questions.find((x) => x.id === qid);
          if (q && !(q.correctOptionIds || []).includes(oid)) {
            recordMistake(q, subjCode);
          }
        }
        render();
      };
    });
  }

  function renderReview(root) {
    const subj = getSubject(state.subjectId);
    const subjCode = subj ? subj.code : "CUSTOM";
    const allQs = state.exam.questions || [];

    root.innerHTML = `
      <div class="page-header">
        <div>
          <button class="btn-ghost" id="btnRevBack" style="margin-bottom:8px;">← Quay lại môn</button>
          <h1 class="page-title">${esc(state.exam.title)}</h1>
          <p class="page-sub" id="revCount">Chế độ Ôn tập • Đang hiển thị ${allQs.length} / ${allQs.length} câu</p>
        </div>
        <div class="exam-actions">
          <button class="btn" id="btnToggleAns">${state.reviewHideAns ? "👁️ Hiện đáp án" : "🙈 Ẩn đáp án"}</button>
          <button class="btn" id="btnPrintRev">🖨️ In / PDF</button>
          <button class="btn btn-primary" id="btnGoQuiz">⏱️ Thi thử đề này</button>
        </div>
      </div>

      <div class="toolbar">
        <input class="input" id="revSearch" type="search" placeholder="Tìm kiếm câu hỏi, đáp án hoặc giải thích..." value="${esc(state.searchQuery)}" />
      </div>

      <div id="revList"></div>
    `;

    const countEl = document.getElementById("revCount");
    const listEl = document.getElementById("revList");
    const toggleBtn = document.getElementById("btnToggleAns");

    const updateReviewList = () => {
      const s = state.searchQuery.trim().toLowerCase();
      const qs = allQs.filter((q) =>
        !s ||
        (q.prompt || "").toLowerCase().includes(s) ||
        (q.vi || "").toLowerCase().includes(s) ||
        (q.code || "").toLowerCase().includes(s) ||
        (q.explanation || "").toLowerCase().includes(s) ||
        (q.options || []).some((o) => (o.text || "").toLowerCase().includes(s))
      );

      countEl.textContent = `Chế độ Ôn tập • Đang hiển thị ${qs.length} / ${allQs.length} câu`;
      if (!qs.length) {
        listEl.innerHTML = `<div class="cozy-card" style="color:var(--ink-soft);text-align:center;padding:28px;">Không tìm thấy câu hỏi nào khớp với "<strong>${esc(state.searchQuery)}</strong>".</div>`;
        return;
      }

      listEl.innerHTML = qs.map((q, idx) => {
        const isStar = Boolean(state.starred[q.id]);
        return `
          <article class="q-card">
            <div class="q-head">
              <span class="q-num">Câu ${idx + 1}</span>
              <button class="btn-ghost" data-rstar="${esc(q.id)}" style="margin-left:auto;${isStar ? "border-color:#f59e0b;color:#f59e0b;" : ""}">${isStar ? "⭐ Đã lưu" : "☆ Lưu câu khó"}</button>
            </div>
            <div class="q-prompt">${formatRichText(q.prompt)}</div>
            ${renderMedia(q)}
            <div class="opt-list">
              ${(q.options || []).map((o) => {
                const ok = !state.reviewHideAns && (q.correctOptionIds || []).includes(o.id);
                return `<div class="opt-btn ${ok ? "correct" : ""}" style="cursor:default;"><strong>${esc(o.id)}.</strong> ${formatRichText(o.text)} ${ok ? "✅" : ""}</div>`;
              }).join("")}
            </div>
            ${!state.reviewHideAns && q.explanation ? `<div class="exp-box">💡 ${formatExp(q.explanation)}</div>` : ""}
          </article>`;
      }).join("");

      listEl.querySelectorAll("[data-rstar]").forEach((b) => {
        b.onclick = () => {
          const q = allQs.find((x) => x.id === b.dataset.rstar);
          if (q) toggleStar(q, subjCode);
          updateReviewList();
        };
      });
    };

    document.getElementById("btnRevBack").onclick = () => openSubject(state.subjectId);
    toggleBtn.onclick = () => {
      state.reviewHideAns = !state.reviewHideAns;
      toggleBtn.textContent = state.reviewHideAns ? "👁️ Hiện đáp án" : "🙈 Ẩn đáp án";
      updateReviewList();
    };
    document.getElementById("btnPrintRev").onclick = () => window.print();
    document.getElementById("btnGoQuiz").onclick = () => startExam(state.subjectId, state.exam, true);

    const inp = document.getElementById("revSearch");
    inp.oninput = () => {
      state.searchQuery = inp.value;
      updateReviewList();
    };

    updateReviewList();
  }

  function renderSavedCollection(root, type) {
    const isMistake = type === "mistakes";
    const map = isMistake ? state.mistakes : state.starred;
    const items = Object.values(map);

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${isMistake ? "📕 Sổ tay câu sai" : "⭐ Câu hỏi đã lưu"}</h1>
          <p class="page-sub">${items.length} câu hỏi đang được lưu trên trình duyệt của bạn.</p>
        </div>
        ${items.length ? `
          <div class="exam-actions">
            <button class="btn btn-primary" id="btnPracticeSaved">⏱️ Luyện lại ${items.length} câu này</button>
            <button class="btn btn-danger" id="btnClearSaved">🗑️ Xóa tất cả</button>
          </div>` : ""}
      </div>

      ${!items.length ? `<div class="card">Chưa có câu hỏi nào. Khi bạn làm sai trong phòng thi thử hoặc bấm ⭐ Lưu, câu hỏi sẽ tự động hiện tại đây!</div>` : items.map((q, idx) => `
        <article class="q-card">
          <div class="q-head">
            <span class="q-num">Câu ${idx + 1}</span>
            ${q.subjectCode ? `<span class="badge">${esc(q.subjectCode)}</span>` : ""}
            <button class="btn-ghost" data-del="${esc(q.id)}" style="margin-left:auto;">✓ Đã thuộc / Xóa</button>
          </div>
          <div class="q-prompt">${formatRichText(q.prompt)}</div>
          ${renderMedia(q)}
          <div class="opt-list">
            ${(q.options || []).map((o) => {
              const ok = (q.correctOptionIds || []).includes(o.id);
              return `<div class="opt-btn ${ok ? "correct" : ""}" style="cursor:default;"><strong>${esc(o.id)}.</strong> ${formatRichText(o.text)} ${ok ? "✅" : ""}</div>`;
            }).join("")}
          </div>
          ${q.explanation ? `<div class="exp-box">💡 ${formatExp(q.explanation)}</div>` : ""}
        </article>`).join("")}
    `;

    const pBtn = document.getElementById("btnPracticeSaved");
    if (pBtn) {
      pBtn.onclick = () => {
        const firstSubj = getAllSubjects()[0];
        startExam(firstSubj ? firstSubj.id : "swt301", {
          id: type + "-practice",
          title: isMistake ? "Luyện lại Sổ tay câu sai" : "Luyện lại Câu hỏi đã lưu",
          durationMinutes: Math.max(10, items.length),
          questions: items,
        }, true);
      };
    }
    const cBtn = document.getElementById("btnClearSaved");
    if (cBtn) {
      cBtn.onclick = () => {
        if (!confirm("Bạn chắc chắn muốn xóa toàn bộ danh sách này?")) return;
        if (isMistake) { state.mistakes = {}; saveLS(LS_MISTAKES, {}); }
        else { state.starred = {}; saveLS(LS_STARRED, {}); }
        render();
      };
    }
    root.querySelectorAll("[data-del]").forEach((b) => {
      b.onclick = () => {
        delete map[b.dataset.del];
        saveLS(isMistake ? LS_MISTAKES : LS_STARRED, map);
        toast("Đã xóa khỏi danh sách");
        render();
      };
    });
  }

  function renderImport(root) {
    const subjects = getAllSubjects();
    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">➕ Thêm môn học & Import bộ đề</h1>
          <p class="page-sub">Tự thêm môn mới (SWR302, FER202, PRJ301...) hoặc nạp đề từ file JSON / văn bản ngay trên trình duyệt.</p>
        </div>
        <div class="exam-actions">
          <button class="btn" id="btnDlSample">⬇️ Tải file mẫu JSON</button>
          <button class="btn" id="btnExportBackup">💾 Sao lưu dữ liệu</button>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2 style="margin:0 0 14px;font-size:1.08rem;">1. Tạo môn học mới</h2>
          <div class="form-group">
            <label>Mã môn (VD: SWR302, FER202)</label>
            <input class="input" id="newSubjCode" placeholder="SWR302" />
          </div>
          <div class="form-group">
            <label>Tên môn học</label>
            <input class="input" id="newSubjName" placeholder="Software Requirement" />
          </div>
          <div class="form-group">
            <label>Học kỳ / Ghi chú</label>
            <input class="input" id="newSubjSem" placeholder="Kỳ 5" />
          </div>
          <button class="btn btn-primary full-width" id="btnCreateSubj">Tạo môn học</button>
        </div>

        <div class="card">
          <h2 style="margin:0 0 14px;font-size:1.08rem;">2. Import bộ đề vào môn</h2>
          <div class="form-group">
            <label>Chọn môn học đích</label>
            <select class="select" id="impTargetSubj">
              ${subjects.map((s) => `<option value="${esc(s.id)}">${esc(s.code)} — ${esc(s.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>Tên bộ đề</label>
            <input class="input" id="impExamTitle" placeholder="VD: Đề FE FA26 (60 câu)" />
          </div>
          <div class="form-group">
            <label>Chọn file .json hoặc dán nội dung JSON / TXT (Câu hỏi | Đáp án)</label>
            <input type="file" id="impFile" accept=".json,.txt" style="margin-bottom:8px;" />
            <textarea class="textarea" id="impText" placeholder='Dán mảng JSON câu hỏi hoặc mỗi dòng: Câu hỏi | Đáp án'></textarea>
            <div class="helper">Hỗ trợ cả JSON chuẩn A/B/C/D (có giải thích) lẫn định dạng nhanh <code>Câu hỏi | Đáp án</code>.</div>
          </div>
          <button class="btn btn-primary full-width" id="btnDoImport">📥 Import bộ đề ngay</button>
        </div>
      </div>
    `;

    document.getElementById("btnDlSample").onclick = () => {
      const sample = [
        {
          prompt: "Which technique is a black-box test design technique?",
          options: [
            { id: "A", text: "Statement coverage" },
            { id: "B", text: "Equivalence partitioning" },
            { id: "C", text: "Branch coverage" },
            { id: "D", text: "Path testing" },
          ],
          correctOptionIds: ["B"],
          explanation: "Equivalence partitioning (Phân vùng tương đương) là kỹ thuật kiểm thử hộp đen.",
        },
      ];
      const blob = new Blob([JSON.stringify(sample, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "sample_exam_import.json";
      a.click();
    };

    document.getElementById("btnExportBackup").onclick = () => {
      const backup = {
        customSubjects: state.customSubjects,
        mistakes: state.mistakes,
        starred: state.starred,
        history: state.history,
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "fpt_study_hub_backup.json";
      a.click();
      toast("Đã xuất file sao lưu!");
    };

    document.getElementById("btnCreateSubj").onclick = () => {
      const code = document.getElementById("newSubjCode").value.trim().toUpperCase();
      const name = document.getElementById("newSubjName").value.trim();
      const sem = document.getElementById("newSubjSem").value.trim() || "Tự chọn";
      if (!code || !name) return toast("Vui lòng nhập Mã môn và Tên môn!");
      const id = code.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      if (getSubject(id)) return toast("Môn học này đã tồn tại!");
      const palette = ["#7c3aed", "#059669", "#d97706", "#db2777", "#0891b2"];
      state.customSubjects.push({
        id, code, name, semester: sem,
        description: `Bộ đề tự thêm cho môn ${code} — ${name}.`,
        color: palette[state.customSubjects.length % palette.length],
        exams: [],
      });
      saveLS(LS_CUSTOM_SUBJECTS, state.customSubjects);
      toast(`Đã tạo môn ${code}!`);
      render();
    };

    document.getElementById("impFile").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { document.getElementById("impText").value = reader.result; };
      reader.readAsText(file, "utf-8");
    };

    document.getElementById("btnDoImport").onclick = () => {
      const targetId = document.getElementById("impTargetSubj").value;
      const title = document.getElementById("impExamTitle").value.trim() || `Bộ đề Import (${new Date().toLocaleDateString("vi-VN")})`;
      const raw = document.getElementById("impText").value.trim();
      if (!raw) return toast("Vui lòng chọn file hoặc dán nội dung câu hỏi!");

      let questions = [];
      try {
        const parsed = JSON.parse(raw);
        const arr = Array.isArray(parsed) ? parsed : (parsed.questions || []);
        questions = arr.map((q, i) => ({
          id: q.id || `imp-${Date.now()}-${i}`,
          prompt: q.prompt || q.question || "",
          options: q.options || [],
          correctOptionIds: q.correctOptionIds || (q.answer ? [q.answer] : []),
          explanation: q.explanation || "",
        })).filter((q) => q.prompt && q.options.length);
      } catch {
        // Fallback: parse "Question | Answer" lines and auto-build 4 choices
        const pairs = raw.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes("|")).map((l) => {
          const [q, a] = l.split("|", 2);
          return { q: q.trim(), a: a.trim() };
        }).filter((x) => x.q && x.a);

        const allAns = [...new Set(pairs.map((p) => p.a))];
        questions = pairs.map((p, i) => {
          const others = allAns.filter((x) => x !== p.a).sort(() => Math.random() - 0.5).slice(0, 3);
          const optsText = [p.a, ...others].sort(() => Math.random() - 0.5);
          const letters = ["A", "B", "C", "D"];
          const options = optsText.map((t, idx) => ({ id: letters[idx], text: t }));
          const correctId = options.find((o) => o.text === p.a).id;
          return {
            id: `txt-${Date.now()}-${i}`,
            prompt: p.q,
            options,
            correctOptionIds: [correctId],
            explanation: `Đáp án đúng: ${correctId}. ${p.a}`,
          };
        });
      }

      if (!questions.length) return toast("Không đọc được câu hỏi hợp lệ. Hãy kiểm tra lại định dạng!");

      let targetCustom = state.customSubjects.find((s) => s.id === targetId);
      if (!targetCustom) {
        const base = getSubject(targetId);
        targetCustom = { ...base, exams: [] };
        state.customSubjects.push(targetCustom);
      }
      targetCustom.exams.unshift({
        id: `exam-imp-${Date.now()}`,
        title,
        description: `Bộ đề tự import (${questions.length} câu).`,
        durationMinutes: 60,
        questions,
      });
      saveLS(LS_CUSTOM_SUBJECTS, state.customSubjects);
      toast(`Đã import thành công ${questions.length} câu hỏi!`);
      openSubject(targetId);
    };
  }

  function render() {
    renderSidebar();
    const root = document.getElementById("mainView");
    if (state.view === "dashboard") renderDashboard(root);
    else if (state.view === "subject") renderSubject(root);
    else if (state.view === "runner") renderRunner(root);
    else if (state.view === "review") renderReview(root);
    else if (state.view === "guide") renderGuide(root);
    else if (state.view === "mistakes") renderSavedCollection(root, "mistakes");
    else if (state.view === "starred") renderSavedCollection(root, "starred");
    else if (state.view === "import") renderImport(root);
  }

  // Init listeners
  document.querySelectorAll(".nav-pill-btn[data-view]").forEach((btn) => {
    btn.onclick = () => navigate(btn.dataset.view);
  });
  document.getElementById("brandHome").onclick = () => navigate("dashboard");
  document.getElementById("themeToggle").onclick = () => applyTheme(!document.body.classList.contains("dark"));
  const streakTopBtn = document.getElementById("streakTopBtn");
  if (streakTopBtn) streakTopBtn.onclick = () => openStreakModal();
  const streakModalClose = document.getElementById("streakModalClose");
  if (streakModalClose) streakModalClose.onclick = () => closeStreakModal();
  const streakModal = document.getElementById("streakModal");
  if (streakModal) {
    streakModal.onclick = (e) => { if (e.target === streakModal) closeStreakModal(); };
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeStreakModal();
  });

  applyTheme(loadLS(LS_THEME, "light") === "dark");
  const streakToastMsg = recordDailyVisit();
  render();
  if (streakToastMsg) {
    setTimeout(() => toast(streakToastMsg, 4200), 350);
  }
})();
