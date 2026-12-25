(function () {
  // First-open welcome (phone apps only): language -> location -> prayer alerts -> ready.
  //
  // Why it exists: prayer alerts are off until a switch is turned on, so before this a new user could tap "Allow" on the
  // iPhone's notification question and still never get an alert. Each system question now follows a screen that explains it.
  //
  // APP_STATE.onboarding.status: "new" (still in the welcome), "done", or "" (used the app before 1.8.3).
  // People who already use the app keep every setting; if their alerts are off they see the alerts screen once.

  const TEXT = {
    ar: {
      next: "متابعة",
      langTitle: "أهلًا بك في نور الصلاة",
      langSub: "اختر اللغة",
      locTitle: "أين تصلّي؟",
      locSub: "نحتاج موقعك لحساب مواقيت الصلاة واتجاه القبلة. تتم الحسابات على هاتفك.",
      gps: "استخدام موقعي",
      gpsBusy: "جارٍ تحديد موقعك…",
      pick: "اختيار مدينتي",
      pickLabel: "المدينة",
      pickPlaceholder: "اختر مدينة",
      searchLabel: "مدينتك ليست في القائمة؟",
      searchPlaceholder: "اكتب اسم المدينة",
      search: "بحث",
      searching: "جارٍ البحث…",
      noResults: "لا توجد نتائج.",
      searchFailed: "تعذر البحث. تحقق من الاتصال بالإنترنت.",
      gpsFailed: "لم نتمكن من معرفة موقعك. اختر مدينتك من القائمة.",
      alertTitle: "تنبيهات الصلاة",
      alertSub: "كيف تحب أن ننبهك عند دخول وقت كل صلاة؟ يمكنك تغيير ذلك لاحقًا من الإعدادات.",
      adhan: "الأذان",
      adhanSub: "إشعار مع صوت الأذان",
      quiet: "إشعار فقط",
      quietSub: "بدون صوت الأذان",
      none: "بدون تنبيهات",
      noneSub: "سأفتح التطبيق بنفسي",
      denied: "الإشعارات مغلقة من إعدادات الهاتف. لتصلك التنبيهات افتح: الإعدادات ← الإشعارات ← NoorPrayer، ثم فعّل «السماح بالإشعارات».",
      openSettings: "فتح إعدادات الهاتف",
      readyTitle: "كل شيء جاهز",
      nextPrayer: "الصلاة القادمة",
      city: "المدينة",
      method: "طريقة الحساب",
      methodNote: "إذا اختلفت المواقيت عن مسجدك، غيّر طريقة الحساب من الإعدادات.",
      alerts: "التنبيهات",
      on: "مفعّلة",
      off: "متوقفة",
      blocked: "مغلقة من إعدادات الهاتف",
      widgetTitle: "أضف الصلاة القادمة إلى شاشتك الرئيسية",
      widgetSteps: ["اضغط مطولًا على مكان فارغ في الشاشة الرئيسية", "اضغط «تعديل» ثم «إضافة ودجت»", "ابحث عن NoorPrayer واختر الحجم"],
      start: "ابدأ"
    },
    en: {
      next: "Continue",
      langTitle: "Welcome to NoorPrayer",
      langSub: "Choose your language",
      locTitle: "Where do you pray?",
      locSub: "Your location is needed for prayer times and the Qibla direction. The times are worked out on your phone.",
      gps: "Use my location",
      gpsBusy: "Finding your location…",
      pick: "Choose my city",
      pickLabel: "City",
      pickPlaceholder: "Choose a city",
      searchLabel: "City not in the list?",
      searchPlaceholder: "Type a city name",
      search: "Search",
      searching: "Searching…",
      noResults: "No results.",
      searchFailed: "Search did not work. Check your internet connection.",
      gpsFailed: "We could not get your location. Choose your city from the list.",
      alertTitle: "Prayer alerts",
      alertSub: "How should we tell you when each prayer time starts? You can change this later in Settings.",
      adhan: "Adhan",
      adhanSub: "A notification with the adhan sound",
      quiet: "Notification only",
      quietSub: "Without the adhan sound",
      none: "No alerts",
      noneSub: "I will open the app myself",
      denied: "Notifications are off in your phone's settings. To get alerts, open Settings > Notifications > NoorPrayer and turn on Allow Notifications.",
      openSettings: "Open phone Settings",
      readyTitle: "You are all set",
      nextPrayer: "Next prayer",
      city: "City",
      method: "Calculation method",
      methodNote: "If the times differ from your mosque, change the method in Settings.",
      alerts: "Alerts",
      on: "On",
      off: "Off",
      blocked: "Off in phone settings",
      widgetTitle: "Put the next prayer on your Home Screen",
      widgetSteps: ["Touch and hold an empty spot on the Home Screen", "Tap Edit, then Add Widget", "Search for NoorPrayer and choose a size"],
      start: "Start"
    }
  };

  // ---- Sensible defaults from the phone (used once, for a brand-new user) --------------------------------------
  const ZONE_CITY = {
    "Asia/Riyadh": "riyadh", "Asia/Dubai": "dubai", "Asia/Qatar": "doha", "Africa/Cairo": "cairo", "Asia/Amman": "amman",
    "Asia/Jerusalem": "jerusalem", "Asia/Hebron": "jerusalem", "Europe/Istanbul": "istanbul", "Asia/Istanbul": "istanbul",
    "Asia/Karachi": "karachi", "Asia/Jakarta": "jakarta", "Asia/Kuala_Lumpur": "kuala-lumpur", "Europe/London": "london",
    "Europe/Paris": "paris", "America/New_York": "new-york", "America/Chicago": "chicago", "America/Toronto": "toronto"
  };

  // Usual calculation method of the country, found from the phone's time zone (no network needed).
  const METHOD_ZONES = {
    Makkah: ["Asia/Riyadh", "Asia/Aden", "Asia/Bahrain"],
    Qatar: ["Asia/Qatar"],
    Kuwait: ["Asia/Kuwait"],
    Dubai: ["Asia/Dubai", "Asia/Muscat"],
    Egypt: ["Africa/Cairo", "Africa/Khartoum", "Africa/Tripoli", "Asia/Damascus", "Asia/Beirut"],
    Karachi: ["Asia/Karachi", "Asia/Dhaka", "Asia/Kolkata", "Asia/Calcutta", "Asia/Kabul", "Asia/Colombo", "Asia/Kathmandu", "Asia/Katmandu"],
    Tehran: ["Asia/Tehran"],
    Turkey: ["Europe/Istanbul", "Asia/Istanbul", "Turkey"],
    Malaysia: ["Asia/Kuala_Lumpur", "Asia/Kuching"],
    Singapore: ["Asia/Singapore", "Asia/Brunei", "Asia/Jakarta", "Asia/Pontianak", "Asia/Makassar", "Asia/Jayapura"],
    ISNA: [
      "America/New_York", "America/Detroit", "America/Chicago", "America/Denver", "America/Boise", "America/Phoenix", "America/Los_Angeles",
      "America/Anchorage", "America/Juneau", "America/Adak", "America/Menominee", "Pacific/Honolulu", "America/Toronto", "America/Montreal",
      "America/Vancouver", "America/Edmonton", "America/Winnipeg", "America/Regina", "America/Halifax", "America/Moncton", "America/St_Johns"
    ]
  };

  function timeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (_) {
      return "";
    }
  }

  function methodForZone(zone) {
    if (/^America\/(Indiana|Kentucky|North_Dakota)\//.test(zone)) return "ISNA";
    return Object.keys(METHOD_ZONES).find((m) => METHOD_ZONES[m].includes(zone)) || "MWL";
  }

  function languageForPhone() {
    const first = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return /^ar\b/i.test(first) ? "ar" : "en";
  }

  function applyNewUserDefaults() {
    const zone = timeZone();
    window.APP_STATE.settings.lang = languageForPhone();
    window.APP_STATE.settings.calcMethod = methodForZone(zone);
  }

  // ---- State -----------------------------------------------------------------------------------------------------
  let steps = [];
  let index = 0;
  let root = null;
  let opts = {};
  let wantCity = false;
  let note = "";
  let choice = "adhan";
  let blocked = false;
  let busy = false;
  let finished = false;
  const waiting = [];

  const T = () => TEXT[window.I18N?.getLang?.() === "en" ? "en" : "ar"];
  const state = () => window.APP_STATE;
  const status = () => (state().onboarding && state().onboarding.status) || "";

  function setStatus(value) {
    state().onboarding = { ...(state().onboarding || {}), status: value };
  }

  // Runs fn once nothing in the welcome is on screen (the iPhone bridge starts ads through this).
  function whenDone(fn) {
    if (finished) fn();
    else waiting.push(fn);
  }

  function release() {
    if (finished) return;
    finished = true;
    waiting.splice(0).forEach((fn) => fn());
  }

  function isIOS() {
    return window.Capacitor?.getPlatform?.() === "ios";
  }

  // Decides what this launch needs. Called before the first render.
  function plan(firstRun) {
    if (firstRun) {
      applyNewUserDefaults();
      if (window.Native?.isNative?.()) setStatus("new");
      else setStatus("done");
    }
    if (!window.Native?.isNative?.() || status() === "done") return [];
    if (status() === "new") return ["lang", "location", "alerts", "ready"];

    const n = state().settings.notifications;
    if (n.enabled || n.audioEnabled) {
      setStatus("done");
      return [];
    }
    return ["alerts", "ready"];
  }

  // ---- Small DOM helpers -----------------------------------------------------------------------------------------
  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text, onClick, id) {
    const b = make("button", className, text);
    b.type = "button";
    if (id) b.id = id;
    b.addEventListener("click", onClick);
    return b;
  }

  function choiceRow(id, title, sub, selected, onClick) {
    const b = button("wl-choice" + (selected ? " selected" : ""), null, onClick, id);
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", selected ? "true" : "false");
    const words = make("span", "wl-choice-text");
    words.append(make("strong", "", title));
    if (sub) words.append(make("span", "", sub));
    b.append(words, make("span", "wl-dot"));
    return b;
  }

  // ---- Steps -----------------------------------------------------------------------------------------------------
  function stepLang(body, foot) {
    const x = T();
    body.append(make("h1", "", x.langTitle), make("p", "wl-sub", x.langSub));
    const group = make("div", "wl-group");
    group.setAttribute("role", "radiogroup");
    [["ar", "العربية"], ["en", "English"]].forEach(([code, name]) => {
      group.append(
        choiceRow(`wl-lang-${code}`, name, "", state().settings.lang === code, () => {
          state().settings.lang = code;
          opts.render();
          draw();
        })
      );
    });
    body.append(group);
    foot.append(button("btn-primary", x.next, next, "wl-next"));
  }

  function useGps() {
    if (busy) return;
    busy = true;
    note = "";
    draw();
    const fail = () => {
      if (!busy) return;
      busy = false;
      wantCity = true;
      note = T().gpsFailed;
      draw();
    };
    if (!navigator.geolocation) {
      fail();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!busy) return;
        busy = false;
        state().location.mode = "auto";
        opts.applyGps(pos);
        next();
      },
      fail,
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 10 * 60 * 1000 }
    );
  }

  function chooseCity(mode, name, lat, lng) {
    Object.assign(state().location, { mode, cityName: name, lat, lng });
    opts.render();
    next();
  }

  function stepLocation(body, foot) {
    const x = T();
    const ar = window.I18N.getLang() === "ar";
    body.append(make("h1", "", x.locTitle), make("p", "wl-sub", x.locSub));
    if (note) {
      const n = make("p", "wl-note", note);
      n.setAttribute("role", "status");
      body.append(n);
    }

    const gps = button(wantCity ? "btn-secondary wl-wide" : "btn-primary", busy ? x.gpsBusy : x.gps, useGps, "wl-gps");
    gps.disabled = busy;

    if (!wantCity) {
      foot.append(gps);
      const pick = button("btn-secondary wl-wide", x.pick, () => {
        wantCity = true;
        draw();
      }, "wl-pick");
      pick.disabled = busy;
      foot.append(pick);
      return;
    }

    const label = make("label", "wl-label", x.pickLabel);
    label.htmlFor = "wl-city";
    const select = make("select");
    select.id = "wl-city";
    const empty = make("option", "", x.pickPlaceholder);
    empty.value = "";
    select.append(empty);
    window.APP_CONFIG.presetCities.forEach((c) => {
      const o = make("option", "", ar ? c.nameAr : c.nameEn);
      o.value = c.id;
      select.append(o);
    });
    select.value = ZONE_CITY[timeZone()] || "";
    body.append(label, select);

    const label2 = make("label", "wl-label", x.searchLabel);
    label2.htmlFor = "wl-search";
    const row = make("form", "wl-search");
    const input = make("input");
    input.id = "wl-search";
    input.type = "search";
    input.placeholder = x.searchPlaceholder;
    const go = make("button", "btn-secondary", x.search);
    go.type = "submit";
    row.append(input, go);
    const results = make("div", "wl-results");
    results.setAttribute("aria-live", "polite");
    row.addEventListener("submit", async (e) => {
      e.preventDefault();
      const query = input.value.trim();
      if (!query) return;
      input.blur();
      results.replaceChildren(make("p", "wl-sub", x.searching));
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`, {
          headers: { "Accept-Language": ar ? "ar,en" : "en" }
        });
        const data = await res.json();
        results.replaceChildren(
          ...(data.length
            ? data.slice(0, 5).map((item) =>
                button("wl-result", item.display_name, () =>
                  chooseCity("search", String(item.display_name).split(/[,،]/)[0].trim(), Number(item.lat), Number(item.lon))
                )
              )
            : [make("p", "wl-sub", x.noResults)])
        );
      } catch (_) {
        results.replaceChildren(make("p", "wl-sub", x.searchFailed));
      }
    });
    body.append(label2, row, results);

    const ok = button("btn-primary", x.next, () => {
      const c = window.APP_CONFIG.presetCities.find((p) => p.id === select.value);
      if (c) chooseCity("preset", ar ? c.nameAr : c.nameEn, c.lat, c.lng);
    }, "wl-next");
    const sync = () => {
      ok.disabled = busy || !select.value;
    };
    select.addEventListener("change", sync);
    sync();
    foot.append(ok, gps);
  }

  async function confirmAlerts() {
    if (busy) return;
    if (blocked) {
      // They may have just turned notifications on in Settings.
      blocked = window.Native.permissions().notifications === false;
      next();
      return;
    }
    const n = state().settings.notifications;
    n.enabled = choice !== "none";
    n.audioEnabled = choice === "adhan";
    if (choice !== "none") {
      busy = true;
      draw();
      try {
        // On iPhone this shows Apple's question (only once) and resolves to the answer; Android answers later by event.
        const granted = await window.Native.requestPermissions();
        blocked = granted === false;
      } catch (_) {}
      busy = false;
    }
    opts.render();
    if (blocked) draw();
    else next();
  }

  function stepAlerts(body, foot) {
    const x = T();
    body.append(make("h1", "", x.alertTitle), make("p", "wl-sub", blocked ? x.denied : x.alertSub));
    if (!blocked) {
      const group = make("div", "wl-group");
      group.setAttribute("role", "radiogroup");
      [["adhan", x.adhan, x.adhanSub], ["quiet", x.quiet, x.quietSub], ["none", x.none, x.noneSub]].forEach(([id, title, sub]) => {
        group.append(
          choiceRow(`wl-alert-${id}`, title, sub, choice === id, () => {
            if (busy) return;
            choice = id;
            draw();
          })
        );
      });
      body.append(group);
    }
    const ok = button("btn-primary", x.next, confirmAlerts, "wl-next");
    ok.disabled = busy;
    if (blocked && isIOS()) {
      foot.append(button("btn-primary", x.openSettings, () => window.Native.openNotificationSettings(), "wl-settings"));
      ok.className = "btn-secondary wl-wide";
    }
    foot.append(ok);
  }

  function stepReady(body, foot) {
    const x = T();
    body.append(make("h1", "", x.readyTitle));
    const list = make("dl", "wl-summary");
    const add = (k, v) => list.append(make("dt", "", k), make("dd", "", v));
    const up = window.Prayer.getNextPrayer?.();
    if (up) add(x.nextPrayer, up);
    add(x.city, state().location.cityName);
    add(x.method, window.Prayer.getCalcMethodLabel(state().settings.calcMethod));
    const n = state().settings.notifications;
    add(x.alerts, !n.enabled && !n.audioEnabled ? x.off : blocked ? x.blocked : x.on);
    body.append(list, make("p", "wl-sub", x.methodNote));

    if (isIOS()) {
      const card = make("div", "wl-widget");
      card.append(make("h2", "", x.widgetTitle));
      const ol = make("ol");
      x.widgetSteps.forEach((s) => ol.append(make("li", "", s)));
      card.append(ol);
      body.append(card);
    }
    foot.append(button("btn-primary", x.start, next, "wl-next"));
  }

  const STEP = { lang: stepLang, location: stepLocation, alerts: stepAlerts, ready: stepReady };

  // ---- Flow ------------------------------------------------------------------------------------------------------
  function draw() {
    if (!root) return;
    const bar = make("div", "wl-bar");
    bar.setAttribute("aria-hidden", "true");
    steps.forEach((_, i) => bar.append(make("span", i <= index ? "on" : "")));
    const body = make("div", "wl-body");
    const foot = make("div", "wl-foot");
    STEP[steps[index]](body, foot);
    root.replaceChildren(bar, body, foot);
  }

  function next() {
    note = "";
    index += 1;
    if (index < steps.length) {
      draw();
      root.scrollTop = 0;
      return;
    }
    setStatus("done");
    window.StorageAPI.saveState();
    root.remove();
    root = null;
    document.documentElement.classList.remove("wl-open");
    release();
  }

  // options: render() repaints and saves the app, applyGps(position) stores a GPS fix.
  function start(planned, options) {
    steps = planned || [];
    opts = options || {};
    if (!steps.length) {
      release();
      return;
    }
    root = make("div", "wl");
    root.id = "welcome";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    document.documentElement.classList.add("wl-open");
    document.body.append(root);
    draw();
  }

  // The town's name arrives a moment after the position; repaint the last screen if it is showing.
  function refresh() {
    if (root && steps[index] === "ready") draw();
  }

  window.Welcome = { plan, start, whenDone, refresh, methodForZone };
})();
