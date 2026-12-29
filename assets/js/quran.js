(function () {
  // Quran reader: surah/juz browser, "last read" memory, bookmarks, tap-a-verse tafsir (Al-Muyassar),
  // a daily reading plan and a daily reminder.
  //
  // Data lives in assets/data/quran/<n>.json (verse text), assets/data/tafsir/<n>.json (Al-Muyassar)
  // and assets/data/quran/meta.json (surah names, verse counts, juz starts). Files are loaded per surah
  // and cached by the service worker, so reading works offline after the first open.
  // Everything the reader saves is in APP_STATE.quran.

  const TOTAL = 6236;
  const REMINDER_DAYS = 7; // how many days of reminders the phone app schedules ahead
  const FIRED_KEY = "noor-quran-fired";
  const GOALS = [0, 30, 60, 90, 180, 365];

  // Recitation: one small mp3 per verse. Streamed by default; the iPhone app can also keep a surah on the device.
  const AUDIO_BASE = "https://everyayah.com/data/";
  const FULL_QURAN_MB = 350; // estimate for the whole Quran at 64 kbps; a surah is sized by its share of the text
  const RECITERS = [
    { id: "alafasy", ar: "مشاري العفاسي", en: "Mishary Alafasy", folder: "Alafasy_64kbps" },
    { id: "husary", ar: "محمود خليل الحصري", en: "Mahmoud Khalil Al-Husary", folder: "Husary_64kbps" },
    { id: "basit", ar: "عبد الباسط عبد الصمد (مرتل)", en: "Abdul Basit (Murattal)", folder: "Abdul_Basit_Murattal_64kbps" }
  ];

  // The Arabic text is QuranEnc's own, unchanged (assets/data/README.md). QuranEnc gives the Arabic text no version number,
  // so the date it was fetched is shown as its version.
  const QURAN_TEXT_VERSION = "2026-12-29";
  const STR = {
    ar: {
      title: "قراءة القرآن",
      continue: "تابع القراءة",
      startFrom: "ابدأ من سورة الفاتحة",
      verse: "آية",
      surah: "سورة",
      juz: "الجزء",
      goalLabel: "خطة الختمة",
      goalOff: "بدون خطة",
      goalDays: (d) => `ختمة خلال ${d} يومًا`,
      today: "ورد اليوم",
      todayRange: (a, b, n) => `من ${a} إلى ${b} (${n} آية)`,
      remaining: (n) => `المتبقي اليوم: ${n} آية`,
      todayDone: "أتممت ورد اليوم، بارك الله فيك",
      khatmDone: "ما شاء الله، أتممت الختمة",
      newKhatm: "بدء ختمة جديدة",
      searchBtn: "🔍 ابحث في آيات القرآن",
      searchHint: "اكتب كلمة أو أكثر من الآية، أو رقم السورة والآية مثل 2:255",
      searchLoading: "جارٍ تجهيز البحث...",
      searchNone: "لا توجد آيات مطابقة",
      searchCount: (n) => `${n} آية`,
      searchMore: "عرض المزيد",
      searchGo: (s, a) => `اذهب إلى ${s} آية ${a}`,
      listen: "استمع",
      listenFromStart: "استمع من بداية السورة",
      listenOne: "هذه الآية فقط",
      listenOn: "متابعة حتى أوقفها",
      pause: "إيقاف مؤقت",
      resume: "متابعة",
      stopAudio: "إيقاف",
      audioTitle: "الاستماع",
      reciter: "القارئ",
      nowPlaying: (name, a) => `${name} • آية ${a}`,
      audioFail: "تعذر تشغيل الصوت. تحقق من الاتصال بالإنترنت.",
      dlStart: (size) => `تحميل السورة للاستماع بدون إنترنت (${size})`,
      dlProgress: (n, total) => `جارٍ التحميل: ${n} / ${total}`,
      dlCancel: "إلغاء التحميل",
      dlDone: "السورة محمّلة وتعمل بدون إنترنت",
      dlDelete: "حذف التحميل",
      dlFail: "تعذر التحميل. تحقق من الاتصال وأعد المحاولة.",
      dlNote: "التحميل متاح في تطبيق الآيفون. قد يحذف النظام الملفات إذا امتلأ التخزين، وعندها يعمل الصوت عبر الإنترنت.",
      audioCredit: "التلاوات من everyayah.com",
      finishSurah: "أتممت قراءة هذه السورة",
      finishedSurah: "تم تسجيل إتمام السورة",
      khatmCount: (n) => `عدد الختمات المكتملة: ${n}`,
      myKhatms: "ختماتي",
      khatmsDone: "عدد الختمات",
      currentKhatm: "الختمة الحالية",
      notStarted: "لم تبدأ بعد",
      continueShort: "متابعة القراءة",
      addKhatm: "أتممت ختمة خارج التطبيق",
      addKhatmAsk: "إضافة ختمة واحدة إلى العدد؟",
      restart: "ابدأ الختمة من جديد",
      restartAsk: "إعادة الختمة الحالية إلى البداية؟ عدد الختمات لن يتغير.",
      readToday: "اقرأ ورد اليوم",
      reminderOn: "تذكير يومي بالقراءة",
      reminderTime: "وقت التذكير",
      notifBlocked: "الإشعارات محظورة في المتصفح. فعّلها من إعدادات الموقع.",
      notifWeb: "في المتصفح يصلك التذكير أثناء فتح التطبيق. في تطبيق الجوال يصلك دائمًا.",
      browse: "تصفح",
      surahs: "السور",
      juzs: "الأجزاء",
      search: "ابحث عن سورة",
      bookmarks: "العلامات المحفوظة",
      none: "لا توجد نتائج",
      close: "إغلاق",
      back: "رجوع",
      smaller: "تصغير الخط",
      larger: "تكبير الخط",
      prevSurah: "السورة السابقة",
      nextSurah: "السورة التالية",
      tafsir: "التفسير الميسر",
      tafsirLoading: "جارٍ تحميل التفسير...",
      tafsirFail: "تعذر تحميل التفسير. تحقق من الاتصال ثم أعد المحاولة.",
      bookmark: "حفظ علامة",
      unbookmark: "إزالة العلامة",
      setLast: "اجعلها آخر قراءة",
      lastSet: "تم الحفظ",
      lastMark: "📍 آخر قراءة",
      textSource: `نص القرآن الكريم — المصدر: QuranEnc.com • نسخة النص: \u2066${QURAN_TEXT_VERSION}\u2069`,
      prevVerse: "الآية السابقة",
      nextVerse: "الآية التالية",
      loadFail: "تعذر تحميل السورة. تحقق من الاتصال.",
      credit: "نص المصحف: المصدر QuranEnc.com (بدون أي تعديل). التفسير الميسر: مجمع الملك فهد لطباعة المصحف الشريف.",
      notifTitle: "ورد القرآن",
      notifLast: (name, a) => `أكمل قراءتك من ${name} آية ${a}`,
      notifPlan: (n, from) => `ورد اليوم ${n} آية، ابدأ من ${from}`,
      notifStart: "حان وقت وردك من القرآن"
    },
    en: {
      title: "Read the Quran",
      continue: "Continue reading",
      startFrom: "Start from Al-Fatihah",
      verse: "Verse",
      surah: "Surah",
      juz: "Juz",
      goalLabel: "Khatm plan",
      goalOff: "No plan",
      goalDays: (d) => `Finish in ${d} days`,
      today: "Today's reading",
      todayRange: (a, b, n) => `${a} to ${b} (${n} verses)`,
      remaining: (n) => `Left today: ${n} verses`,
      todayDone: "Today's reading is done. May Allah bless you",
      khatmDone: "You have completed the Quran",
      newKhatm: "Start a new khatm",
      searchBtn: "🔍 Search the Quran verses",
      searchHint: "Type one or more Arabic words from the verse, or a reference like 2:255",
      searchLoading: "Preparing search...",
      searchNone: "No matching verses",
      searchCount: (n) => `${n} verses`,
      searchMore: "Show more",
      searchGo: (s, a) => `Go to ${s} verse ${a}`,
      listen: "Listen",
      listenFromStart: "Listen from the start of the surah",
      listenOne: "This verse only",
      listenOn: "Continue until I stop",
      pause: "Pause",
      resume: "Resume",
      stopAudio: "Stop",
      audioTitle: "Listen",
      reciter: "Reciter",
      nowPlaying: (name, a) => `${name} • verse ${a}`,
      audioFail: "Could not play the audio. Check your internet connection.",
      dlStart: (size) => `Download this surah for offline listening (${size})`,
      dlProgress: (n, total) => `Downloading: ${n} / ${total}`,
      dlCancel: "Cancel download",
      dlDone: "This surah is downloaded and works offline",
      dlDelete: "Delete download",
      dlFail: "Download failed. Check your connection and try again.",
      dlNote: "Downloads are available in the iPhone app. iOS may remove the files if storage runs low; the audio then streams online.",
      audioCredit: "Recitations: everyayah.com",
      finishSurah: "I finished this surah",
      finishedSurah: "Surah marked as finished",
      khatmCount: (n) => `Khatms completed: ${n}`,
      myKhatms: "My Khatms",
      khatmsDone: "Khatms completed",
      currentKhatm: "Current khatm",
      notStarted: "Not started yet",
      continueShort: "Continue reading",
      addKhatm: "I finished a khatm outside the app",
      addKhatmAsk: "Add one khatm to the count?",
      restart: "Restart the current khatm",
      restartAsk: "Move the current khatm back to the start? The khatm count stays the same.",
      readToday: "Read today's portion",
      reminderOn: "Daily reading reminder",
      reminderTime: "Reminder time",
      notifBlocked: "Notifications are blocked in the browser. Allow them in the site settings.",
      notifWeb: "In a browser the reminder arrives while the app is open. In the phone app it always arrives.",
      browse: "Browse",
      surahs: "Surahs",
      juzs: "Juz",
      search: "Search for a surah",
      bookmarks: "Saved bookmarks",
      none: "No results",
      close: "Close",
      back: "Back",
      smaller: "Smaller text",
      larger: "Larger text",
      prevSurah: "Previous surah",
      nextSurah: "Next surah",
      tafsir: "Tafsir Al-Muyassar (Arabic)",
      tafsirLoading: "Loading tafsir...",
      tafsirFail: "Could not load the tafsir. Check your connection and try again.",
      bookmark: "Save bookmark",
      unbookmark: "Remove bookmark",
      setLast: "Set as last read",
      lastSet: "Saved",
      lastMark: "📍 Last read",
      textSource: `Quran text — Source: QuranEnc.com • text version: \u2066${QURAN_TEXT_VERSION}\u2069`,
      prevVerse: "Previous verse",
      nextVerse: "Next verse",
      loadFail: "Could not load the surah. Check your connection.",
      credit: "Quran text: source QuranEnc.com (unchanged). Tafsir Al-Muyassar: King Fahd Glorious Quran Printing Complex.",
      notifTitle: "Quran reading",
      notifLast: (name, a) => `Continue from ${name}, verse ${a}`,
      notifPlan: (n, from) => `Today's reading is ${n} verses, start from ${from}`,
      notifStart: "It is time for your Quran reading"
    }
  };

  let META = null;
  let OFFSETS = null; // OFFSETS[s - 1] = number of verses before surah s
  const cache = { quran: {}, tafsir: {} };
  let reader = null; // { s, sheetAt, pages, page, at, starts, ends } while the reader is open
  let saveTimer = null;
  let scrollTimer = null;
  let layoutTimer = null;
  let pageWatcher = null; // ResizeObserver: re-cuts the pages when the screen or the audio card changes size
  let searchText = ""; // kept across re-renders so a refresh never wipes what the user typed
  let browseMode = "surah";

  // ---------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------
  function lang() {
    return window.I18N?.getLang?.() === "en" ? "en" : "ar";
  }

  function t(key) {
    return STR[lang()][key];
  }

  function qs(id) {
    return document.getElementById(id);
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function state() {
    const st = window.APP_STATE;
    if (!st.quran || typeof st.quran !== "object") st.quran = {};
    const q = st.quran;
    if (!Array.isArray(q.bookmarks)) q.bookmarks = [];
    if (!q.reminder || typeof q.reminder !== "object") q.reminder = { enabled: false, time: "21:00" };
    if (!q.plan || typeof q.plan !== "object") q.plan = { day: "", startIdx: 0 };
    if (!Number.isFinite(Number(q.goalDays))) q.goalDays = 0;
    if (!Number.isFinite(Number(q.khatmCount)) || q.khatmCount < 0) q.khatmCount = 0;
    if (typeof q.khatmCounted !== "boolean") q.khatmCounted = false;
    if (!q.audio || typeof q.audio !== "object") q.audio = {};
    if (!RECITERS.some((r) => r.id === q.audio.reciter)) q.audio.reciter = RECITERS[0].id;
    if (!q.audio.downloaded || typeof q.audio.downloaded !== "object") q.audio.downloaded = {};
    if (!Number.isFinite(Number(q.fontScale)) || q.fontScale < 0.8 || q.fontScale > 2) q.fontScale = 1;
    return q;
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => window.StorageAPI?.saveState?.(), 250);
  }

  function dayKey(date) {
    const d = date || new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
  }

  async function loadJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return res.json();
  }

  function getMeta() {
    if (META) return Promise.resolve(META);
    return loadJSON("./assets/data/quran/meta.json").then((m) => {
      META = m;
      OFFSETS = [];
      let count = 0;
      m.surahs.forEach((s) => {
        OFFSETS.push(count);
        count += s.v;
      });
      return m;
    });
  }

  function getSurah(kind, n) {
    if (cache[kind][n]) return Promise.resolve(cache[kind][n]);
    return loadJSON(`./assets/data/${kind}/${n}.json`).then((rows) => {
      cache[kind][n] = rows;
      return rows;
    });
  }

  function surahName(n) {
    const s = META.surahs[n - 1];
    return lang() === "ar" ? s.ar : s.en;
  }

  // Position of a verse in the whole Quran, 1..6236
  function toIdx(s, a) {
    return OFFSETS[s - 1] + a;
  }

  function fromIdx(i) {
    const idx = Math.min(TOTAL, Math.max(1, i));
    let s = META.surahs.length;
    while (s > 1 && OFFSETS[s - 1] >= idx) s -= 1;
    return { s, a: idx - OFFSETS[s - 1] };
  }

  function lastIdx() {
    const last = state().last;
    if (!last || !META) return 0;
    return toIdx(last.s, last.a);
  }

  // Khatm position: the furthest verse read in order in the current khatm (1..6236, 0 = not started).
  // It only moves forward, and only inside the surah that holds the next unread verse, so opening
  // Al-Kahf on a Friday or reciting An-Nas never moves it or counts a khatm.
  // (Older saves have no khatmPos: it starts from the last-read verse.)
  function khatmIdx() {
    const q = state();
    if (!META) return 0;
    if (!Number.isFinite(Number(q.khatmPos))) q.khatmPos = q.khatmCounted ? TOTAL : lastIdx();
    return Math.min(TOTAL, Math.max(0, Number(q.khatmPos)));
  }

  // Reading verse (s, a): moves the khatm on if this is reading in order.
  function advanceKhatm(s, a) {
    const q = state();
    const pos = khatmIdx();
    if (pos >= TOTAL) return;
    const idx = toIdx(s, a);
    if (idx <= pos) return;
    if (fromIdx(pos + 1).s !== s) return; // a jump to another surah
    q.khatmPos = idx;
  }

  function arabicNumber(n) {
    return String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  }

  function place(i) {
    const p = fromIdx(i);
    return `${surahName(p.s)} ${t("verse")} ${p.a}`;
  }

  function juzOf(s, a) {
    const idx = toIdx(s, a);
    let j = 1;
    META.juz.forEach((start, i) => {
      if (toIdx(start[0], start[1]) <= idx) j = i + 1;
    });
    return j;
  }

  // ---------------------------------------------------------------
  // Daily plan
  // ---------------------------------------------------------------
  function ensurePlanDay() {
    const q = state();
    const li = khatmIdx();
    const today = dayKey();
    if (q.plan.day !== today || li < q.plan.startIdx) {
      q.plan.day = today;
      q.plan.startIdx = li;
      save();
    }
  }

  function portion() {
    const q = state();
    const goal = Number(q.goalDays) || 0;
    if (!goal) return null;
    ensurePlanDay();
    const per = Math.ceil(TOTAL / goal);
    const start = q.plan.startIdx + 1;
    const end = Math.min(TOTAL, q.plan.startIdx + per);
    return { per, start, end, finished: start > TOTAL };
  }

  // ---------------------------------------------------------------
  // Home (inside the Quran tab)
  // ---------------------------------------------------------------
  function section(titleText) {
    const wrap = el("div", "card qr-card");
    if (titleText) wrap.appendChild(el("h3", "section-title", titleText));
    return wrap;
  }

  // "My Khatms": how many times the Quran was finished and where the current khatm stands.
  // The current position is the last-read verse saved by the reader.
  function renderKhatm(root) {
    const q = state();
    const card = section(t("myKhatms"));
    card.classList.add("qr-khatm");

    const count = el("div", "qr-khatm-count");
    count.appendChild(el("span", "qr-khatm-num", String(Number(q.khatmCount) || 0)));
    count.appendChild(el("span", "qr-khatm-label", t("khatmsDone")));
    card.appendChild(count);

    const li = khatmIdx();
    const at = li > 0 ? fromIdx(li) : null;
    const finished = li >= TOTAL;
    const pct = finished ? 100 : Math.floor((li / TOTAL) * 100);

    const cur = el("div", "qr-khatm-current");
    cur.appendChild(el("p", "qr-khatm-caption", t("currentKhatm")));
    if (finished) cur.appendChild(el("p", "qr-khatm-where", t("khatmDone")));
    else if (at) cur.appendChild(el("p", "qr-khatm-where", `${t("juz")} ${juzOf(at.s, at.a)} • ${t("surah")} ${surahName(at.s)}`));
    else cur.appendChild(el("p", "qr-khatm-where", t("notStarted")));

    const row = el("div", "qr-khatm-bar");
    const shell = el("div", "progress-shell");
    const fill = el("div", "progress-fill");
    fill.style.width = `${pct}%`;
    shell.appendChild(fill);
    row.appendChild(shell);
    row.appendChild(el("span", "qr-khatm-pct", `${pct}%`));
    cur.appendChild(row);
    card.appendChild(cur);

    const btn = el("button", "btn-primary qr-continue");
    btn.type = "button";
    if (finished) {
      btn.textContent = t("newKhatm");
      btn.onclick = startNewKhatm;
    } else if (at) {
      btn.textContent = t("continueShort");
      btn.onclick = () => openReader(at.s, at.a);
    } else {
      btn.textContent = t("startFrom");
      btn.onclick = () => openReader(1, 1);
    }
    card.appendChild(btn);

    const links = el("div", "qr-khatm-links");
    const add = el("button", "qr-link", t("addKhatm"));
    add.type = "button";
    add.onclick = () => {
      if (!window.confirm(t("addKhatmAsk"))) return;
      q.khatmCount = (Number(q.khatmCount) || 0) + 1;
      window.StorageAPI?.saveState?.();
      render();
    };
    links.appendChild(add);
    if (at && !finished) {
      const restart = el("button", "qr-link", t("restart"));
      restart.type = "button";
      restart.onclick = () => {
        if (!window.confirm(t("restartAsk"))) return;
        startNewKhatm();
      };
      links.appendChild(restart);
    }
    card.appendChild(links);
    root.appendChild(card);
  }

  function renderPlan(root) {
    const q = state();
    const card = section(t("goalLabel"));

    const sel = el("select");
    sel.id = "qr-goal";
    GOALS.forEach((g) => {
      const opt = el("option", null, g ? t("goalDays")(g) : t("goalOff"));
      opt.value = String(g);
      sel.appendChild(opt);
    });
    sel.value = String(GOALS.includes(Number(q.goalDays)) ? Number(q.goalDays) : 0);
    sel.onchange = () => {
      q.goalDays = Number(sel.value) || 0;
      q.plan = { day: "", startIdx: 0 };
      window.StorageAPI?.saveState?.();
      render();
      window.Native?.scheduleSync?.();
    };
    const group = el("div", "input-group");
    group.appendChild(sel);
    card.appendChild(group);

    const p = portion();
    if (p) {
      const box = el("div", "qr-today");
      box.appendChild(el("p", "center-strong", t("today")));
      if (p.finished) {
        box.appendChild(el("p", "section-subtitle", t("khatmDone")));
        const again = el("button", "btn-secondary");
        again.type = "button";
        again.textContent = t("newKhatm");
        again.onclick = startNewKhatm;
        box.appendChild(again);
      } else {
        box.appendChild(el("p", "section-subtitle", t("todayRange")(place(p.start), place(p.end), p.end - p.start + 1)));
        const li = khatmIdx();
        const total = p.end - q.plan.startIdx;
        const done = Math.max(0, Math.min(total, li - q.plan.startIdx));
        const shell = el("div", "progress-shell");
        const fill = el("div", "progress-fill");
        fill.style.width = `${Math.round((done / Math.max(1, total)) * 100)}%`;
        shell.appendChild(fill);
        box.appendChild(shell);
        box.appendChild(el("p", "section-subtitle", li >= p.end ? t("todayDone") : t("remaining")(p.end - li)));
        const go = el("button", "btn-secondary");
        go.type = "button";
        go.textContent = t("readToday");
        go.onclick = () => {
          const target = fromIdx(Math.min(Math.max(li + 1, p.start), TOTAL));
          openReader(target.s, target.a);
        };
        box.appendChild(go);
      }
      card.appendChild(box);
    }

    // Reminder
    const rem = el("div", "qr-reminder");
    const row = el("label", "qr-check");
    const cb = el("input");
    cb.type = "checkbox";
    cb.id = "qr-reminder-on";
    cb.checked = !!q.reminder.enabled;
    row.appendChild(cb);
    row.appendChild(el("span", null, t("reminderOn")));
    rem.appendChild(row);

    const timeGroup = el("div", "input-group");
    const timeLabel = el("label", null, t("reminderTime"));
    timeLabel.setAttribute("for", "qr-reminder-time");
    const time = el("input");
    time.type = "time";
    time.id = "qr-reminder-time";
    time.value = /^\d{2}:\d{2}$/.test(q.reminder.time) ? q.reminder.time : "21:00";
    timeGroup.appendChild(timeLabel);
    timeGroup.appendChild(time);
    timeGroup.classList.toggle("hidden", !q.reminder.enabled);
    rem.appendChild(timeGroup);

    const note = el("p", "section-subtitle");
    rem.appendChild(note);
    const updateNote = () => {
      const stt = window.Alerts?.notificationState?.();
      if (!cb.checked) note.textContent = "";
      else if (stt === "blocked") note.textContent = t("notifBlocked");
      else if (!window.Native?.isNative?.()) note.textContent = t("notifWeb");
      else note.textContent = "";
    };
    updateNote();

    cb.onchange = async () => {
      q.reminder.enabled = cb.checked;
      timeGroup.classList.toggle("hidden", !cb.checked);
      if (cb.checked) {
        try {
          await window.Alerts?.ensurePermission?.();
        } catch (_) {}
      }
      window.StorageAPI?.saveState?.();
      window.Native?.scheduleSync?.();
      updateNote();
    };
    time.onchange = () => {
      if (/^\d{2}:\d{2}$/.test(time.value)) q.reminder.time = time.value;
      window.StorageAPI?.saveState?.();
      window.Native?.scheduleSync?.();
    };
    card.appendChild(rem);
    root.appendChild(card);
  }

  function renderBrowse(root) {
    const q = state();
    const card = section(t("browse"));
    const find = el("button", "btn-secondary qr-continue qr-find-btn");
    find.type = "button";
    find.textContent = t("searchBtn");
    find.onclick = openSearch;
    card.appendChild(find);
    const tabs = el("div", "qr-tabs");
    const bSurah = el("button", "btn-secondary", t("surahs"));
    const bJuz = el("button", "btn-ghost", t("juzs"));
    [bSurah, bJuz].forEach((b) => (b.type = "button"));
    tabs.appendChild(bSurah);
    tabs.appendChild(bJuz);
    card.appendChild(tabs);

    const search = el("input");
    search.type = "search";
    search.placeholder = t("search");
    search.setAttribute("aria-label", t("search"));
    search.className = "qr-search";
    search.value = searchText;
    card.appendChild(search);

    const list = el("div", "qr-list");
    card.appendChild(list);
    const empty = el("p", "section-subtitle hidden", t("none"));
    card.appendChild(empty);

    let mode = browseMode;
    const draw = () => {
      list.innerHTML = "";
      const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9\u0621-\u064a]/g, "");
      const needle = norm(search.value);
      let shown = 0;
      if (mode === "surah") {
        META.surahs.forEach((s) => {
          const label = `${s.n}. ${lang() === "ar" ? s.ar : s.en}`;
          if (needle && !norm(`${s.n}${s.ar}${s.en}`).includes(needle)) return;
          const b = el("button", "juz-btn qr-item", label);
          b.type = "button";
          b.onclick = () => openReader(s.n, 1);
          list.appendChild(b);
          shown += 1;
        });
      } else {
        META.juz.forEach((start, i) => {
          const label = `${t("juz")} ${i + 1}`;
          if (needle && !norm(`${label}${start[0]}`).includes(needle)) return;
          const b = el("button", "juz-btn qr-item", `${label} • ${surahName(start[0])} ${start[1]}`);
          b.type = "button";
          b.onclick = () => openReader(start[0], start[1]);
          list.appendChild(b);
          shown += 1;
        });
      }
      empty.classList.toggle("hidden", shown > 0);
    };
    const setMode = (m) => {
      mode = m;
      browseMode = m;
      bSurah.className = m === "surah" ? "btn-secondary" : "btn-ghost";
      bJuz.className = m === "juz" ? "btn-secondary" : "btn-ghost";
      draw();
    };
    bSurah.onclick = () => setMode("surah");
    bJuz.onclick = () => setMode("juz");
    search.oninput = () => {
      searchText = search.value;
      draw();
    };
    setMode(mode);
    root.appendChild(card);

    if (q.bookmarks.length) {
      const bm = section(t("bookmarks"));
      const wrap = el("div", "qr-bookmarks");
      q.bookmarks.forEach((b) => {
        const row = el("div", "qr-bm-row");
        const open = el("button", "btn-ghost qr-bm-open", `${surahName(b.s)} ${t("verse")} ${b.a}`);
        open.type = "button";
        open.onclick = () => openReader(b.s, b.a);
        const del = el("button", "btn-ghost qr-bm-del", "✕");
        del.type = "button";
        del.setAttribute("aria-label", t("unbookmark"));
        del.onclick = () => {
          q.bookmarks = q.bookmarks.filter((x) => !(x.s === b.s && x.a === b.a));
          window.StorageAPI?.saveState?.();
          render();
        };
        row.appendChild(open);
        row.appendChild(del);
        wrap.appendChild(row);
      });
      bm.appendChild(wrap);
      root.appendChild(bm);
    }

    root.appendChild(el("p", "section-subtitle qr-credit", t("credit")));
  }

  async function render() {
    const root = qs("quran-app");
    if (!root) return;
    try {
      await getMeta();
    } catch (_) {
      root.innerHTML = "";
      root.appendChild(el("p", "section-subtitle", t("loadFail")));
      return;
    }
    root.innerHTML = "";
    renderKhatm(root);
    renderPlan(root);
    renderBrowse(root);
  }

  // ---------------------------------------------------------------
  // Reader
  // ---------------------------------------------------------------
  function ensureReaderDom() {
    let node = qs("quran-reader");
    if (node) return node;

    node = el("div", "qr-reader hidden");
    node.id = "quran-reader";
    node.setAttribute("role", "dialog");
    node.setAttribute("aria-modal", "true");

    const head = el("div", "qr-head");
    const close = el("button", "btn-ghost qr-x", "✕");
    close.type = "button";
    close.id = "qr-close";
    const title = el("div", "qr-title");
    title.id = "qr-title";
    const sizes = el("div", "qr-sizes");
    const minus = el("button", "btn-ghost", "A−");
    const plus = el("button", "btn-ghost", "A+");
    [minus, plus].forEach((b) => (b.type = "button"));
    minus.id = "qr-smaller";
    plus.id = "qr-larger";
    sizes.appendChild(minus);
    sizes.appendChild(plus);
    const find = el("button", "btn-ghost", "🔍");
    find.type = "button";
    find.id = "qr-find";
    find.onclick = openSearch;
    sizes.insertBefore(find, sizes.firstChild);
    head.appendChild(close);
    head.appendChild(title);
    head.appendChild(sizes);

    const body = el("div", "qr-body");
    body.id = "qr-body";

    const sheet = el("div", "qr-sheet hidden");
    sheet.id = "qr-sheet";

    const bar = el("div", "qr-player hidden");
    bar.id = "qr-player";
    const pPrev = el("button", "btn-ghost", "⏮");
    const pToggle = el("button", "btn-primary", "▶");
    const pNext = el("button", "btn-ghost", "⏭");
    const pStop = el("button", "btn-ghost", "✕");
    [pPrev, pToggle, pNext, pStop].forEach((b) => (b.type = "button"));
    pToggle.id = "qr-player-toggle";
    const pLabel = el("div", "qr-player-label");
    pLabel.id = "qr-player-label";
    pPrev.onclick = () => stepVerse(-1);
    pNext.onclick = () => stepVerse(1);
    pToggle.onclick = pauseResume;
    pStop.onclick = stopAudio;
    pStop.setAttribute("aria-label", t("stopAudio"));
    bar.appendChild(pToggle);
    bar.appendChild(pPrev);
    bar.appendChild(pNext);
    bar.appendChild(pLabel);
    bar.appendChild(pStop);

    node.appendChild(head);
    node.appendChild(body);
    node.appendChild(sheet);
    node.appendChild(bar);
    document.body.appendChild(node);

    close.onclick = closeReader;
    minus.onclick = () => changeFont(-0.1);
    plus.onclick = () => changeFont(0.1);
    document.addEventListener("keydown", (e) => {
      const panelOpen = qs("qr-search") && !qs("qr-search").classList.contains("hidden");
      if (reader && !panelOpen && !/^(SELECT|INPUT)$/.test(e.target.tagName || "")) {
        if (e.key === "ArrowLeft") turnPage(1);
        if (e.key === "ArrowRight") turnPage(-1);
      }
      if (e.key === "Escape") {
        const panel = qs("qr-search");
        if (panel && !panel.classList.contains("hidden")) closeSearch();
        else if (reader) closeReader();
      }
    });
    return node;
  }

  function applyFont() {
    const node = qs("quran-reader");
    if (node) node.style.setProperty("--qf", String(state().fontScale));
  }

  function changeFont(delta) {
    const q = state();
    q.fontScale = Math.min(1.8, Math.max(0.8, Math.round((q.fontScale + delta) * 10) / 10));
    applyFont();
    layoutPages();
    window.StorageAPI?.saveState?.();
  }

  // Reaching the last verse of An-Nas completes one khatm. It is counted once; starting a new khatm re-arms it.
  function noteKhatm() {
    const q = state();
    if (!META || q.khatmCounted) return;
    if (khatmIdx() >= TOTAL) {
      q.khatmCount = Number(q.khatmCount) + 1;
      q.khatmCounted = true;
      window.StorageAPI?.saveState?.();
    }
  }

  function startNewKhatm() {
    const q = state();
    q.last = null;
    q.khatmPos = 0;
    q.khatmCounted = false;
    q.plan = { day: "", startIdx: 0 };
    window.StorageAPI?.saveState?.();
    render();
  }

  // Marks in the text: a tag above the verse where you left off (the point you resume from), and a ribbon on bookmarked verses.
  function applyMarks(markA) {
    const body = qs("qr-body");
    if (!body || !reader) return;
    body.querySelectorAll(".qmark").forEach((n) => n.remove());
    body.querySelectorAll(".qv-mark").forEach((n) => n.classList.remove("qv-mark"));
    reader.markA = markA;
    if (markA) {
      const target = body.querySelector(`.qv[data-a="${markA}"]`);
      if (target) {
        target.classList.add("qv-mark");
        const tag = el("div", "qmark", t("lastMark"));
        target.parentNode.insertBefore(tag, target);
      }
    }
    const marked = new Set(state().bookmarks.filter((b) => b.s === reader.s).map((b) => b.a));
    body.querySelectorAll(".qv").forEach((n) => n.classList.toggle("qv-bm", marked.has(Number(n.dataset.a))));
  }

  function setLast(s, a) {
    const q = state();
    if (q.last && q.last.s === s && q.last.a === a) return;
    q.last = { s, a };
    advanceKhatm(s, a);
    noteKhatm();
    save();
  }

  // ---------------------------------------------------------------
  // Pages. The surah is cut into screen-size columns that never scroll up or down. Column 1 is on the right and
  // the next ones follow to its left, so dragging the finger to the right turns to the next page, as in a mushaf.
  // Slots in the scroller: 0 = previous surah (not for surah 1), then the pages, then the next surah (not for 114).
  // ---------------------------------------------------------------
  function firstSlot() {
    return reader.s > 1 ? 1 : 0; // the slot that holds page 1
  }

  function cutPages() {
    const body = qs("qr-body");
    const flow = body && body.querySelector(".qr-flow");
    if (!reader || !flow || !body.clientWidth || !body.clientHeight) return false;
    const w = body.clientWidth;
    const gap = 32;
    const first = firstSlot();
    flow.style.width = `${w - gap}px`;
    flow.style.height = `${body.clientHeight - 16}px`;
    flow.style.columnWidth = `${w - gap}px`;
    flow.style.columnGap = `${gap}px`;
    flow.style.right = `${first * w + gap / 2}px`;

    const origin = flow.getBoundingClientRect().right;
    // A column spans [origin - (p-1)w - (w-gap), origin - (p-1)w]; the middle of a box tells which one it is in.
    const columnOf = (rect) => Math.max(1, Math.floor((origin + gap / 2 - (rect.left + rect.right) / 2) / w) + 1);
    reader.starts = [0];
    reader.ends = [0];
    flow.querySelectorAll(".qv").forEach((n) => {
      const rects = n.getClientRects();
      reader.starts.push(columnOf(rects[0]));
      reader.ends.push(columnOf(rects[rects.length - 1]));
    });
    reader.pages = columnOf(flow.lastElementChild.getBoundingClientRect());

    body.querySelectorAll(".qr-slot").forEach((n) => n.remove());
    const last = first + reader.pages - 1 + (reader.s < 114 ? 1 : 0);
    for (let i = 0; i <= last; i += 1) {
      const slot = el("div", "qr-slot");
      slot.style.right = `${i * w}px`;
      slot.style.width = `${w}px`;
      const other = i < first ? reader.s - 1 : i >= first + reader.pages ? reader.s + 1 : 0;
      if (other) {
        slot.classList.add("qr-slot-surah");
        slot.appendChild(el("span", null, other < reader.s ? t("prevSurah") : t("nextSurah")));
        slot.appendChild(el("strong", null, surahName(other)));
      }
      body.appendChild(slot);
    }
    return true;
  }

  // Cuts the pages again (text size, rotation, marks) and stays at the same verse.
  function layoutPages() {
    if (!cutPages()) return;
    const { at, into, toEnd } = reader;
    const page = toEnd ? reader.pages : (at ? reader.starts[at] : 1) + (into || 0);
    goPage(Math.min(reader.pages, page), false);
    Object.assign(reader, { at, into, toEnd }); // the same place however often the pages are cut
  }

  function goPage(page, smooth, quiet) {
    const body = qs("qr-body");
    if (!body || !reader || !reader.pages) return;
    const slot = firstSlot() + page - 1;
    const left = -slot * body.clientWidth;
    // Turns made by the app itself (audio, re-layout) must not move the "last read" place.
    if (smooth && !quiet) {
      reader.quiet = false;
      reader.userTurn = true;
    } else if (Math.abs(body.scrollLeft - left) > 2 && !reader.userTurn) {
      reader.quiet = true;
    }
    if (page >= 1 && page <= reader.pages) showPageInfo(page);
    const glide = smooth && document.visibilityState === "visible";
    body.scrollTo({ left, behavior: glide ? "smooth" : "instant" });
  }

  function turnPage(delta) {
    if (!reader || !reader.pages) return;
    const page = reader.page + delta;
    if ((page < 1 && reader.s <= 1) || (page > reader.pages && reader.s >= 114)) return;
    closeSheet();
    goPage(page, true);
  }

  // The verse that stands for a page: the first one that begins on it (or the one running through it).
  function verseOfPage(page) {
    let a = reader.starts.indexOf(page, 1);
    if (a < 1) a = reader.ends.findIndex((end, i) => i > 0 && end >= page);
    return a < 1 ? reader.ends.length - 1 : a; // after the last verse: only the "finished" button
  }

  function showPageInfo(page) {
    reader.page = page;
    reader.toEnd = false;
    reader.at = page === 1 ? 0 : verseOfPage(page);
    reader.into = reader.at ? page - reader.starts[reader.at] : 0; // pages into a long verse
    qs("qr-title").textContent = `${surahName(reader.s)} • ${t("juz")} ${juzOf(reader.s, verseOfPage(page))}`;
  }

  function showVerse(a, smooth) {
    if (!reader || !reader.starts || !reader.starts[a]) return;
    if (reader.starts[a] !== reader.page) goPage(reader.starts[a], smooth, true);
  }

  function onReaderScroll() {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(onPageSettled, 120);
  }

  function onPageSettled() {
    const body = qs("qr-body");
    if (!reader || !reader.pages || reader.turning || !body.clientWidth) return;
    const raw = -body.scrollLeft / body.clientWidth;
    const slot = Math.round(raw);
    if (Math.abs(raw - slot) > 0.02) return; // the finger is still holding the page half way
    const page = slot - firstSlot() + 1;
    const s = reader.s;
    const total = META.surahs[s - 1].v;
    if (page < 1) {
      reader.turning = true;
      openReader(s - 1, 1, "back").then(() => saveSurahPlace(s - 1));
      return;
    }
    if (page > reader.pages) {
      reader.turning = true;
      setLast(s, total); // turned past the last page: the whole surah has been read
      openReader(s + 1, 1, "next").then(() => saveSurahPlace(s + 1));
      return;
    }
    const quiet = reader.quiet;
    reader.quiet = false;
    reader.userTurn = false;
    if (page !== reader.page) showPageInfo(page);
    if (!quiet) setLast(s, page === reader.pages ? total : verseOfPage(page));
  }

  // After turning into another surah, that page becomes the "last read" place.
  function saveSurahPlace(s) {
    if (reader && reader.s === s && reader.pages) setLast(s, verseOfPage(reader.page));
  }

  // turned = arrived by turning a page: "next" from the surah before, "back" from the one after (opens the last page).
  async function openReader(s, a, turned) {
    try {
      await getMeta();
    } catch (_) {
      return;
    }
    const node = ensureReaderDom();
    applyFont();
    reader = { s, sheetAt: 0, at: a > 1 ? a : 0, toEnd: turned === "back" }; // a recitation goes on while other surahs are opened
    node.classList.remove("hidden");
    node.style.setProperty("--qr-hh", `${node.querySelector(".qr-head").offsetHeight}px`);
    document.body.classList.add("qr-open");
    qs("qr-title").textContent = `${surahName(s)} • ${t("juz")} ${juzOf(s, a || 1)}`;
    closeSheet();

    // A fresh scroller every time: the phone remembers the old scroll offset of a reused one and
    // slides the text from it. It stays invisible until the position is set.
    const oldBody = qs("qr-body");
    const body = oldBody.cloneNode(false);
    body.addEventListener("scroll", onReaderScroll, { passive: true });
    body.addEventListener("contextmenu", (e) => e.preventDefault());
    body.addEventListener("pointerdown", () => reader && (reader.quiet = false), { passive: true });
    if (pageWatcher) pageWatcher.disconnect();
    oldBody.replaceWith(body);
    body.style.visibility = "hidden";
    body.appendChild(el("p", "section-subtitle", "..."));

    let verses;
    try {
      // The font is bundled, so this is quick; waiting stops the text from re-flowing after it shows.
      const fontReady = document.fonts && document.fonts.load
        ? Promise.race([document.fonts.load('400 1.6rem "Amiri"', "بِسْمِ"), new Promise((r) => setTimeout(r, 1200))]).catch(() => null)
        : Promise.resolve();
      verses = await getSurah("quran", s);
      await fontReady;
    } catch (_) {
      body.innerHTML = "";
      body.appendChild(el("p", "section-subtitle", t("loadFail")));
      body.style.visibility = "";
      return;
    }
    if (!reader || reader.s !== s) return; // user moved on while it loaded

    body.innerHTML = "";
    const flow = el("div", "qr-flow");
    body.appendChild(flow);
    renderAudioCard(flow, s);
    flow.firstChild.setAttribute("dir", lang() === "ar" ? "rtl" : "ltr");
    const source = el("p", "qr-source", t("textSource"));
    source.setAttribute("dir", lang() === "ar" ? "rtl" : "ltr");
    flow.appendChild(source);
    if (s !== 1 && s !== 9) {
      flow.appendChild(el("p", "qr-bismillah", "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"));
    }
    const text = el("div", "qr-text");
    text.setAttribute("dir", "rtl");
    text.setAttribute("lang", "ar");
    verses.forEach((v, i) => {
      const num = i + 1;
      const span = el("span", "qv");
      span.dataset.a = String(num);
      span.appendChild(document.createTextNode(`${v}\u00A0`)); // no-break space keeps the verse number on the same line as the last word
      span.appendChild(el("span", "qn", `﴿${arabicNumber(num)}﴾`));
      span.appendChild(document.createTextNode(" "));
      span.onclick = () => openSheet(s, num);
      text.appendChild(span);
    });
    flow.appendChild(text);
    // The resume point is fixed while reading (it follows your scrolling in the background), so you can see where you left off.
    applyMarks(!turned && state().last && state().last.s === s && state().last.a > 0 ? state().last.a : 0);

    const finish = el("button", "btn-primary qr-finish", t("finishSurah"));
    finish.type = "button";
    finish.onclick = () => {
      setLast(s, verses.length);
      noteKhatm();
      window.StorageAPI?.saveState?.();
      finish.textContent = t("finishedSurah");
      finish.disabled = true;
    };
    flow.appendChild(finish);

    markPlaying();
    layoutPages();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (reader && reader.s === s && body.isConnected) layoutPages(); // once more after the phone has laid the page out
        body.style.visibility = "";
      })
    );
    if (window.ResizeObserver) {
      pageWatcher = new ResizeObserver(() => {
        clearTimeout(layoutTimer);
        layoutTimer = setTimeout(layoutPages, 60);
      });
      pageWatcher.observe(body);
      pageWatcher.observe(flow.querySelector(".qr-audio"));
    }
  }

  function closeReader() {
    const node = qs("quran-reader");
    if (node) node.classList.add("hidden");
    document.body.classList.remove("qr-open");
    clearTimeout(scrollTimer);
    clearTimeout(layoutTimer);
    if (pageWatcher) pageWatcher.disconnect();
    stopAudio();
    reader = null;
    window.StorageAPI?.saveState?.();
    render();
    window.Native?.scheduleSync?.();
  }

  // ---------------------------------------------------------------
  // Verse sheet: text + tafsir
  // ---------------------------------------------------------------
  function isBookmarked(s, a) {
    return state().bookmarks.some((b) => b.s === s && b.a === a);
  }

  function highlight(a) {
    const body = qs("qr-body");
    if (!body) return;
    body.querySelectorAll(".qv.sel").forEach((n) => n.classList.remove("sel"));
    if (a) {
      const node = body.querySelector(`.qv[data-a="${a}"]`);
      if (node) node.classList.add("sel");
    }
  }

  function closeSheet() {
    const sheet = qs("qr-sheet");
    if (sheet) sheet.classList.add("hidden");
    if (reader) reader.sheetAt = 0;
    highlight(0);
  }

  async function openSheet(s, a) {
    const sheet = qs("qr-sheet");
    if (!sheet || !reader) return;
    reader.sheetAt = a;
    highlight(a);
    sheet.classList.remove("hidden");
    sheet.innerHTML = "";

    const total = META.surahs[s - 1].v;
    const top = el("div", "qr-sheet-top");
    top.appendChild(el("strong", null, `${surahName(s)} • ${t("verse")} ${a}`));
    const x = el("button", "btn-ghost qr-x", "✕");
    x.type = "button";
    x.setAttribute("aria-label", t("close"));
    x.onclick = closeSheet;
    top.appendChild(x);
    sheet.appendChild(top);

    const verseBox = el("p", "qr-sheet-verse");
    verseBox.setAttribute("dir", "rtl");
    verseBox.setAttribute("lang", "ar");
    sheet.appendChild(verseBox);
    sheet.appendChild(el("p", "qr-source", t("textSource")));

    // Two ways to listen: this verse alone, or from here on until the person stops it. Above the tafsir, which can be long.
    sheet.appendChild(el("p", "center-strong qr-listen-title", `🔊 ${t("listen")}`));
    const listen = el("div", "qr-listen");
    const one = el("button", "btn-secondary", t("listenOne"));
    one.type = "button";
    one.onclick = () => playVerse(s, a, true);
    const on = el("button", "btn-primary", t("listenOn"));
    on.type = "button";
    on.onclick = () => {
      closeSheet(); // so the text can be followed
      playVerse(s, a, false);
    };
    listen.appendChild(one);
    listen.appendChild(on);
    sheet.appendChild(listen);

    sheet.appendChild(el("p", "center-strong", t("tafsir")));
    const tafsirBox = el("p", "qr-tafsir", t("tafsirLoading"));
    tafsirBox.setAttribute("dir", "rtl");
    tafsirBox.setAttribute("lang", "ar");
    sheet.appendChild(tafsirBox);

    const actions = el("div", "qr-actions");
    const prev = el("button", "btn-ghost", "◀");
    const next = el("button", "btn-ghost", "▶");
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", t("prevVerse"));
    next.setAttribute("aria-label", t("nextVerse"));
    prev.disabled = a <= 1;
    next.disabled = a >= total;
    prev.onclick = () => gotoVerse(s, a - 1);
    next.onclick = () => gotoVerse(s, a + 1);

    const bm = el("button", "btn-secondary", isBookmarked(s, a) ? t("unbookmark") : t("bookmark"));
    bm.type = "button";
    bm.onclick = () => {
      const q = state();
      if (isBookmarked(s, a)) q.bookmarks = q.bookmarks.filter((b) => !(b.s === s && b.a === a));
      else q.bookmarks.push({ s, a });
      window.StorageAPI?.saveState?.();
      bm.textContent = isBookmarked(s, a) ? t("unbookmark") : t("bookmark");
      if (reader && reader.s === s) {
        applyMarks(reader.markA || 0);
        layoutPages();
      }
    };

    const last = el("button", "btn-secondary", t("setLast"));
    last.type = "button";
    last.onclick = () => {
      state().last = { s, a };
      state().khatmPos = toIdx(s, a); // the user's own choice: also places the khatm here
      noteKhatm();
      window.StorageAPI?.saveState?.();
      last.textContent = t("lastSet");
      if (reader && reader.s === s) {
        applyMarks(a);
        layoutPages();
      }
    };

    actions.appendChild(prev);
    actions.appendChild(bm);
    actions.appendChild(last);
    actions.appendChild(next);
    sheet.appendChild(actions);

    getSurah("quran", s)
      .then((rows) => {
        if (reader && reader.sheetAt === a) verseBox.textContent = rows[a - 1] || "";
      })
      .catch(() => {});
    getSurah("tafsir", s)
      .then((rows) => {
        if (reader && reader.sheetAt === a) tafsirBox.textContent = rows[a - 1] || "";
      })
      .catch(() => {
        if (reader && reader.sheetAt === a) tafsirBox.textContent = t("tafsirFail");
      });
  }

  function gotoVerse(s, a) {
    showVerse(a, true);
    openSheet(s, a);
  }

  // ---------------------------------------------------------------
  // Search the verses
  // ---------------------------------------------------------------
  let searchIndex = null; // [{ s, a, n }] with n = text without diacritics
  let searchLoading = null;

  function normalizeArabic(str) {
    return String(str)
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[إأآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Looser form: the Uthmani text spells some words differently from everyday Arabic (الصلوة / الصلاة),
  // so used as a second try it drops the long vowels.
  function looseArabic(str) {
    return normalizeArabic(str).replace(/[اوي]/g, "");
  }

  function toLatinDigits(str) {
    return String(str).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  }

  function buildIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (searchLoading) return searchLoading;
    searchLoading = getMeta()
      .then(async (m) => {
        const out = [];
        let next = 1;
        const worker = async () => {
          while (next <= 114) {
            const n = next;
            next += 1;
            const rows = await getSurah("quran", n);
            rows.forEach((text, i) => {
              const norm = normalizeArabic(text);
              out.push({ s: n, a: i + 1, n: norm, l: norm.replace(/[اوي]/g, "") });
            });
          }
        };
        await Promise.all([worker(), worker(), worker(), worker()]);
        out.sort((x, y) => x.s - y.s || x.a - y.a);
        searchIndex = out;
        return out;
      })
      .catch((err) => {
        searchLoading = null;
        throw err;
      });
    return searchLoading;
  }

  function ensureSearchDom() {
    const node = ensureReaderDom();
    let panel = qs("qr-search");
    if (panel) return panel;
    panel = el("div", "qr-findpanel hidden");
    panel.id = "qr-search";
    const head = el("div", "qr-head");
    const back = el("button", "btn-ghost qr-x", "✕");
    back.type = "button";
    back.setAttribute("aria-label", t("close"));
    back.onclick = closeSearch;
    const input = el("input");
    input.type = "search";
    input.id = "qr-search-input";
    input.className = "qr-search-input";
    input.setAttribute("enterkeyhint", "search");
    input.setAttribute("aria-label", t("searchBtn"));
    head.appendChild(back);
    head.appendChild(input);
    const hint = el("p", "section-subtitle qr-search-hint");
    hint.id = "qr-search-hint";
    const results = el("div", "qr-results");
    results.id = "qr-results";
    const srcLine = el("p", "qr-source", t("textSource"));
    panel.appendChild(head);
    panel.appendChild(hint);
    panel.appendChild(srcLine);
    panel.appendChild(results);
    node.appendChild(panel);
    let timer = null;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(runSearch, 200);
    });
    return panel;
  }

  async function runSearch() {
    const input = qs("qr-search-input");
    const hint = qs("qr-search-hint");
    const box = qs("qr-results");
    if (!input || !box) return;
    const raw = toLatinDigits(input.value).trim();
    box.innerHTML = "";
    hint.textContent = t("searchHint");
    if (!raw) return;

    // A reference such as 2:255
    const ref = /^(\d{1,3})\s*[:\/\-.]\s*(\d{1,3})$/.exec(raw);
    if (ref) {
      const sn = Number(ref[1]);
      const an = Number(ref[2]);
      if (sn >= 1 && sn <= 114 && an >= 1 && an <= META.surahs[sn - 1].v) {
        const go = el("button", "btn-primary qr-result-go", t("searchGo")(surahName(sn), an));
        go.type = "button";
        go.onclick = () => openFromSearch(sn, an);
        box.appendChild(go);
      } else {
        box.appendChild(el("p", "section-subtitle", t("searchNone")));
      }
      return;
    }

    const words = normalizeArabic(raw).split(" ").filter(Boolean);
    if (!words.length) return;
    hint.textContent = t("searchLoading");
    let index;
    try {
      index = await buildIndex();
    } catch (_) {
      hint.textContent = t("loadFail");
      return;
    }
    if (input.value.trim() === "" || toLatinDigits(input.value).trim() !== raw) return; // the text changed while loading
    hint.textContent = "";
    let hits = index.filter((v) => words.every((w) => v.n.includes(w)));
    if (!hits.length) {
      const loose = looseArabic(raw).split(" ").filter(Boolean);
      if (loose.length) hits = index.filter((v) => loose.every((w) => v.l.includes(w)));
    }
    box.appendChild(el("p", "section-subtitle", hits.length ? t("searchCount")(hits.length) : t("searchNone")));
    let shown = 0;
    const more = el("button", "btn-secondary qr-more", t("searchMore"));
    more.type = "button";
    const draw = async () => {
      const slice = hits.slice(shown, shown + 30);
      const needed = [...new Set(slice.map((h) => h.s))];
      await Promise.all(needed.map((n) => getSurah("quran", n)));
      slice.forEach((h) => {
        const text = cache.quran[h.s][h.a - 1];
        const row = el("button", "qr-result");
        row.type = "button";
        row.appendChild(el("strong", null, `${surahName(h.s)} • ${t("verse")} ${h.a}`));
        const snippet = el("span", "qr-result-text", text.length > 220 ? `${text.slice(0, 220)}…` : text);
        snippet.setAttribute("dir", "rtl");
        snippet.setAttribute("lang", "ar");
        row.appendChild(snippet);
        row.onclick = () => openFromSearch(h.s, h.a);
        box.insertBefore(row, more);
      });
      shown += slice.length;
      more.classList.toggle("hidden", shown >= hits.length);
    };
    box.appendChild(more);
    more.onclick = draw;
    if (hits.length) await draw();
    else more.classList.add("hidden");
  }

  async function openFromSearch(s, a) {
    const panel = qs("qr-search");
    if (panel) panel.classList.add("hidden");
    await openReader(s, a);
    highlight(a);
  }

  function closeSearch() {
    const panel = qs("qr-search");
    if (panel) panel.classList.add("hidden");
    if (!reader) {
      const node = qs("quran-reader");
      if (node) node.classList.add("hidden");
      document.body.classList.remove("qr-open");
    }
  }

  function openSearch() {
    getMeta()
      .then(() => {
        const panel = ensureSearchDom();
        const node = qs("quran-reader");
        node.classList.remove("hidden");
        document.body.classList.add("qr-open");
        panel.classList.remove("hidden");
        qs("qr-search-hint").textContent = t("searchHint");
        const input = qs("qr-search-input");
        input.placeholder = t("searchBtn").replace("🔍 ", "");
        input.focus();
        buildIndex().catch(() => {}); // warm the index while the person types
      })
      .catch(() => {});
  }

  // ---------------------------------------------------------------
  // Audio: streaming, auto-advance, optional offline copy (iPhone app)
  // ---------------------------------------------------------------
  const player = { el: null, s: 0, a: 0, playing: false, local: false, single: false };
  let downloadJob = null; // { s, cancel }

  function pad3(n) {
    return String(n).padStart(3, "0");
  }

  function reciter() {
    const id = state().audio.reciter;
    return RECITERS.find((r) => r.id === id) || RECITERS[0];
  }

  function fsPlugin() {
    return window.NoorFS && typeof window.NoorFS.downloadFile === "function" ? window.NoorFS : null;
  }

  function streamUrl(rec, s, a) {
    return `${AUDIO_BASE}${rec.folder}/${pad3(s)}${pad3(a)}.mp3`;
  }

  function localPath(rec, s, a) {
    return `quran-audio/${rec.id}/${pad3(s)}/${pad3(s)}${pad3(a)}.mp3`;
  }

  function isDownloaded(recId, s) {
    const d = state().audio.downloaded[recId];
    return !!(d && d[s]);
  }

  function estimateMB(s) {
    const total = META.surahs.reduce((sum, x) => sum + x.ch, 0);
    return (FULL_QURAN_MB * META.surahs[s - 1].ch) / total;
  }

  function sizeLabel(s) {
    const mb = estimateMB(s);
    return `\u2066≈ ${mb < 1 ? "<1" : Math.round(mb)} MB\u2069`; // isolated so Arabic text does not flip it to "(MB 28)"
  }

  async function sourceFor(s, a) {
    const rec = reciter();
    const fs = fsPlugin();
    if (fs && isDownloaded(rec.id, s)) {
      try {
        const res = await fs.getUri({ path: localPath(rec, s, a), directory: "CACHE" });
        if (res && res.uri && window.Capacitor?.convertFileSrc) {
          return { url: window.Capacitor.convertFileSrc(res.uri), local: true };
        }
      } catch (_) {}
    }
    return { url: streamUrl(rec, s, a), local: false };
  }

  function audioEl() {
    if (!player.el) {
      player.el = new Audio();
      player.el.preload = "auto";
      player.el.addEventListener("ended", onAudioEnded);
      player.el.addEventListener("error", onAudioError);
    }
    return player.el;
  }

  function markPlaying() {
    const body = qs("qr-body");
    if (body) {
      body.querySelectorAll(".qv.playing").forEach((n) => n.classList.remove("playing"));
      if (player.playing && reader && reader.s === player.s) {
        const node = body.querySelector(`.qv[data-a="${player.a}"]`);
        if (node) node.classList.add("playing");
      }
    }
    updatePlayerBar();
  }

  function updatePlayerBar() {
    const bar = qs("qr-player");
    const node = qs("quran-reader");
    if (!bar || !node) return;
    const active = player.s > 0;
    bar.classList.toggle("hidden", !active);
    const room = active ? "64px" : "0px";
    if (node.style.getPropertyValue("--qr-ph") !== room) {
      node.style.setProperty("--qr-ph", room);
      layoutPages(); // the page gets shorter while the player shows, so no line hides behind it
    }
    if (!active) return;
    qs("qr-player-label").textContent = t("nowPlaying")(surahName(player.s), player.a);
    const toggle = qs("qr-player-toggle");
    toggle.textContent = player.playing ? "⏸" : "▶";
    toggle.setAttribute("aria-label", player.playing ? t("pause") : t("resume"));
  }

  // Is the page with the verse being recited the one on screen? (If the person turned elsewhere, leave them there.)
  function followingAudio() {
    if (!reader || !reader.pages || reader.s !== player.s) return false;
    return reader.page >= reader.starts[player.a] && reader.page <= reader.ends[player.a];
  }

  // single = true plays just this verse; false carries on, surah after surah, until it is stopped.
  // auto = the recitation moved on by itself, so the page turns only if the person was following it.
  async function playVerse(s, a, single, auto) {
    await getMeta();
    const follow = !auto || followingAudio();
    const el = audioEl();
    player.s = s;
    player.a = a;
    player.single = !!single;
    player.playing = true;
    const src = await sourceFor(s, a);
    if (player.s !== s || player.a !== a) return; // another verse was chosen meanwhile
    player.local = src.local;
    el.src = src.url;
    markPlaying();
    if (follow && reader && reader.s === s) {
      showVerse(a, true);
      setLast(s, a);
    }
    try {
      await el.play();
    } catch (_) {
      onAudioError();
    }
  }

  function onAudioEnded() {
    if (!player.playing) return;
    if (player.single) {
      player.playing = false; // one verse only: stop here, the bar stays so it can be replayed
      markPlaying();
      return;
    }
    const total = META.surahs[player.s - 1].v;
    if (player.a < total) {
      playVerse(player.s, player.a + 1, false, true);
    } else if (player.s < 114) {
      const next = player.s + 1;
      const follow = followingAudio();
      playVerse(next, 1, false, true);
      if (follow) openReader(next, 1, "next").then(() => saveSurahPlace(next));
    } else {
      stopAudio();
    }
  }

  async function onAudioError() {
    if (!player.playing || !player.s) return;
    if (player.local) {
      // The offline file was removed by iOS: use the internet copy instead.
      player.local = false;
      const el = audioEl();
      el.src = streamUrl(reciter(), player.s, player.a);
      try {
        await el.play();
        return;
      } catch (_) {}
    }
    player.playing = false;
    markPlaying();
    const label = qs("qr-player-label");
    if (label) label.textContent = t("audioFail");
  }

  function pauseResume() {
    const el = audioEl();
    if (player.playing) {
      player.playing = false;
      el.pause();
    } else if (player.s) {
      player.playing = true;
      el.play().catch(() => onAudioError());
    }
    markPlaying();
  }

  function stepVerse(delta) {
    if (!player.s) return;
    const total = META.surahs[player.s - 1].v;
    const next = player.a + delta;
    if (next >= 1 && next <= total) playVerse(player.s, next, player.single);
  }

  function stopAudio() {
    if (player.el) {
      player.el.pause();
      player.el.removeAttribute("src");
      player.el.load();
    }
    player.playing = false;
    player.s = 0;
    player.a = 0;
    markPlaying();
  }

  // ----- offline copy (iPhone app only) -----
  async function downloadSurah(s, onTick) {
    const fs = fsPlugin();
    if (!fs) throw new Error("no filesystem");
    const rec = reciter();
    const total = META.surahs[s - 1].v;
    const job = { s, cancel: false };
    downloadJob = job;
    let done = 0;
    let next = 1;
    let failed = false;
    const worker = async () => {
      while (!job.cancel && !failed) {
        const a = next;
        next += 1;
        if (a > total) return;
        try {
          await fs.downloadFile({ url: streamUrl(rec, s, a), path: localPath(rec, s, a), directory: "CACHE", recursive: true });
          done += 1;
          onTick(done, total);
        } catch (_) {
          failed = true;
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    downloadJob = null;
    if (job.cancel) return "cancelled";
    if (failed || done < total) throw new Error("download failed");
    const q = state();
    if (!q.audio.downloaded[rec.id]) q.audio.downloaded[rec.id] = {};
    q.audio.downloaded[rec.id][s] = true;
    window.StorageAPI?.saveState?.();
    return "done";
  }

  async function deleteDownload(s) {
    const fs = fsPlugin();
    const rec = reciter();
    try {
      if (fs) await fs.rmdir({ path: `quran-audio/${rec.id}/${pad3(s)}`, directory: "CACHE", recursive: true });
    } catch (_) {}
    const d = state().audio.downloaded[rec.id];
    if (d) delete d[s];
    window.StorageAPI?.saveState?.();
  }

  // The "Listen" card at the top of the reader
  function renderAudioCard(body, s) {
    const card = el("div", "qr-audio");
    card.appendChild(el("strong", null, t("audioTitle")));

    const row = el("div", "qr-audio-row");
    const sel = el("select");
    sel.setAttribute("aria-label", t("reciter"));
    RECITERS.forEach((r) => {
      const o = el("option", null, lang() === "ar" ? r.ar : r.en);
      o.value = r.id;
      sel.appendChild(o);
    });
    sel.value = reciter().id;
    sel.onchange = () => {
      state().audio.reciter = sel.value;
      window.StorageAPI?.saveState?.();
      if (player.s) stopAudio();
      refresh();
    };
    row.appendChild(sel);
    const play = el("button", "btn-primary", `▶ ${t("listenFromStart")}`);
    play.type = "button";
    play.onclick = () => playVerse(s, 1);
    row.appendChild(play);
    card.appendChild(row);

    const dl = el("div", "qr-dl");
    card.appendChild(dl);
    const note = el("p", "section-subtitle qr-audio-note", fsPlugin() ? "" : t("dlNote"));
    card.appendChild(note);
    card.appendChild(el("p", "section-subtitle qr-audio-note", t("audioCredit")));

    function refresh() {
      dl.innerHTML = "";
      const rec = reciter();
      if (!fsPlugin()) return;
      if (downloadJob && downloadJob.s === s) {
        const prog = el("p", "section-subtitle", t("dlProgress")(0, META.surahs[s - 1].v));
        prog.id = "qr-dl-progress";
        const cancel = el("button", "btn-ghost", t("dlCancel"));
        cancel.type = "button";
        cancel.onclick = () => {
          if (downloadJob) downloadJob.cancel = true;
        };
        dl.appendChild(prog);
        dl.appendChild(cancel);
      } else if (isDownloaded(rec.id, s)) {
        dl.appendChild(el("p", "section-subtitle", `✅ ${t("dlDone")}`));
        const del = el("button", "btn-ghost", t("dlDelete"));
        del.type = "button";
        del.onclick = async () => {
          await deleteDownload(s);
          refresh();
        };
        dl.appendChild(del);
      } else {
        const get = el("button", "btn-secondary", `⬇ ${t("dlStart")(sizeLabel(s))}`);
        get.type = "button";
        get.onclick = async () => {
          dl.innerHTML = "";
          const prog = el("p", "section-subtitle", t("dlProgress")(0, META.surahs[s - 1].v));
          const cancel = el("button", "btn-ghost", t("dlCancel"));
          cancel.type = "button";
          cancel.onclick = () => {
            if (downloadJob) downloadJob.cancel = true;
          };
          dl.appendChild(prog);
          dl.appendChild(cancel);
          try {
            await downloadSurah(s, (n, total) => {
              prog.textContent = t("dlProgress")(n, total);
            });
          } catch (_) {
            dl.innerHTML = "";
            dl.appendChild(el("p", "section-subtitle", t("dlFail")));
            const retry = el("button", "btn-secondary", t("dlStart")(sizeLabel(s)));
            retry.type = "button";
            retry.onclick = refresh;
            dl.appendChild(retry);
            return;
          }
          if (reader && reader.s === s) refresh();
        };
        dl.appendChild(get);
      }
    }
    refresh();
    body.appendChild(card);
  }

  // ---------------------------------------------------------------
  // Reminder
  // ---------------------------------------------------------------
  function reminderText() {
    const L = STR[lang()];
    if (!META) return { title: L.notifTitle, body: L.notifStart };
    const q = state();
    const p = portion();
    const li = khatmIdx();
    if (p && !p.finished) {
      const from = fromIdx(Math.min(Math.max(li + 1, p.start), TOTAL));
      return { title: L.notifTitle, body: L.notifPlan(p.end - p.start + 1, `${surahName(from.s)} ${from.a}`) };
    }
    if (q.last) return { title: L.notifTitle, body: L.notifLast(surahName(q.last.s), q.last.a) };
    return { title: L.notifTitle, body: L.notifStart };
  }

  function reminderTime(date) {
    const q = state();
    const parts = /^(\d{2}):(\d{2})$/.exec(q.reminder.time || "21:00") || ["", "21", "00"];
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), Number(parts[1]), Number(parts[2]), 0);
  }

  // Rows for the phone app's scheduler (same shape as the prayer alerts).
  function reminderRows(days) {
    const q = state();
    if (!q.reminder.enabled) return [];
    const msg = reminderText();
    const now = Date.now();
    const rows = [];
    const base = new Date();
    const count = Number(days) > 0 ? Number(days) : REMINDER_DAYS;
    for (let d = 0; d < count; d += 1) {
      const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d, 12, 0, 0);
      const at = reminderTime(day).getTime();
      if (at > now + 5000) {
        rows.push({ t: at, key: `quran-${at}`, title: msg.title, body: msg.body, voice: "makkah", audio: false, notify: true });
      }
    }
    return rows;
  }

  async function showWebNotification(title, body) {
    if (!("Notification" in window) || Notification.permission !== "granted") return false;
    const options = {
      body,
      tag: "noor-quran-daily",
      icon: "./assets/icons/icon-512.png",
      lang: lang(),
      dir: lang() === "ar" ? "rtl" : "ltr"
    };
    try {
      const reg = await navigator.serviceWorker?.getRegistration?.();
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(title, options);
        return true;
      }
    } catch (_) {}
    try {
      new Notification(title, options);
      return true;
    } catch (_) {
      return false;
    }
  }

  // Browser only: called every few seconds by alerts.js while the page is open.
  function checkReminder() {
    if (window.Native?.isNative?.()) return;
    const q = state();
    if (!q.reminder.enabled) return;
    const now = new Date();
    const age = now.getTime() - reminderTime(now).getTime();
    if (age < 0 || age > 2 * 60 * 1000) return;
    let fired = "";
    try {
      fired = localStorage.getItem(FIRED_KEY) || "";
    } catch (_) {}
    const today = dayKey(now);
    if (fired === today) return;
    try {
      localStorage.setItem(FIRED_KEY, today);
    } catch (_) {}
    getMeta()
      .catch(() => null)
      .then(() => {
        const msg = reminderText();
        showWebNotification(msg.title, msg.body);
      });
  }

  function init() {
    getMeta()
      .catch(() => null)
      .then(() => {
        render();
        window.Native?.scheduleSync?.();
        // Load the surah the reader will open at, so tapping the Quran tab shows it at once.
        const last = state().last;
        getSurah("quran", last ? last.s : 1).catch(() => null);
      });
  }

  // Tapping the Quran tab opens the reader full screen at the last read verse.
  // The close button returns to the Quran page (plan, reminder, surah list, bookmarks).
  function bindTab() {
    const btn = document.querySelector('#main-nav-tabs .tab-btn[data-tab="quran"]');
    if (!btn || btn.dataset.qrBound) return;
    btn.dataset.qrBound = "1";
    btn.addEventListener("click", () => {
      setTimeout(() => {
        const last = state().last;
        openReader(last ? last.s : 1, last ? last.a : 1);
      }, 0);
    });
  }
  bindTab();

  // No ad may appear next to the Quran text (QuranEnc's condition): hide the banner while the reader, search or verse panel is open.
  function watchReaderForAds() {
    if (!window.MutationObserver || !document.body) return;
    let hidden = false;
    new MutationObserver(() => {
      const open = document.body.classList.contains("qr-open");
      if (open === hidden) return;
      hidden = open;
      try {
        if (open) window.NoorAds?.suspend?.();
        else window.NoorAds?.resume?.();
      } catch (_) {}
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  watchReaderForAds();

  window.Quran = { render, init, openReader, reminderRows, checkReminder };

  // After the saved state has loaded: fetch the surah list and send the reminder schedule to the phone app.
  setTimeout(init, 1500);
})();
