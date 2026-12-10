(function () {
  // iPhone bridge. Loaded only inside the NoorPrayer iOS app (a Capacitor WebView); CI injects it into www/index.html.
  //
  // The Android app talks to the page through window.NoorNative (see assets/js/native.js).
  // This file provides the same interface on iOS, using Capacitor's Local Notifications plugin, so native.js,
  // alerts.js and the settings screen work unchanged.
  //
  // iOS differences:
  //  - iOS keeps at most 64 pending local notifications, so only the next ~60 alerts are scheduled. The list is
  //    rebuilt every time the app opens (about 12 days of alerts), so open the app now and then.
  //  - A notification sound can be at most 30 seconds, so the adhan is a 28-second clip (adhan-*.caf in the app bundle).

  const cap = window.Capacitor;
  if (!cap || typeof cap.getPlatform !== "function" || cap.getPlatform() !== "ios") return;
  // Native plugins: the app's web view exposes each one as Capacitor.Plugins.<Name>. (Capacitor.registerPlugin is not
  // available to plain, un-bundled JavaScript here, so it is only a fallback.)
  function nativePlugin(name) {
    if (cap.Plugins && cap.Plugins[name]) return cap.Plugins[name];
    return typeof cap.registerPlugin === "function" ? cap.registerPlugin(name) : null;
  }
  const LN = nativePlugin("LocalNotifications");
  const MSG_OFF = "الإشعارات مغلقة لتطبيق NoorPrayer. فعّلها من الإعدادات ← الإشعارات ← NoorPrayer.\n\nNotifications are off for NoorPrayer. Turn them on in Settings > Notifications > NoorPrayer.";

  const MSG_TEST = "سيصل إشعار الاختبار بعد 6 ثوانٍ من ضغط «موافق». اقفل الهاتف (الزر الجانبي) أو ارجع إلى الشاشة الرئيسية الآن، وتأكد أن وضع الصامت مغلق.\n\nThe test notification arrives 6 seconds after you tap OK. Lock the phone (side button) or go to the Home Screen now, and make sure Silent mode is off. iOS does not show notifications while the app is open on screen.";

  // The settings screen text is written for Android; show the iPhone version instead (web files stay untouched).
  const IOS_NOTE = {
    ar: "تطبيق آيفون: يصلك إشعار بالأذان (مقطع حتى 30 ثانية) في وقت كل صلاة حتى مع إغلاق التطبيق أو قفل الهاتف. يتبع الصوت مستوى الرنين ويصمت في وضع الصامت. افتح التطبيق مرة كل أسبوعين تقريبًا لتجديد التنبيهات.",
    en: "iPhone app: a notification with the adhan clip (up to 30 seconds) arrives at every prayer time, even when the app is closed or the phone is locked. The sound follows the ringer volume and is silent in Silent mode. Open the app about every two weeks to refresh the alerts.",
  };

  function patchNote() {
    const el = document.getElementById("push-status");
    if (!el || !/Android|أندرويد/.test(el.textContent)) return;
    const en = window.I18N && window.I18N.getLang && window.I18N.getLang() === "en";
    el.textContent = en ? IOS_NOTE.en : IOS_NOTE.ar;
  }

  if (!LN) {
    // Plugin missing: still define the bridge so the app knows it is native, and tell the user on Test.
    const names = Object.keys(cap.Plugins || {}).join(", ");
    window.NoorNative = {
      schedule: () => 0,
      permissions: () => JSON.stringify({ notifications: false }),
      requestPermissions() {},
      test() {
        alert("Notification plugin not found. Plugins: " + names);
      },
      privacyOptionsRequired: () => false,
      showPrivacyOptions() {},
    };
    return;
  }

  // ---- Home / lock screen widget ---------------------------------------------------------------
  // The native widget reads the next ~8 days of prayer times from shared storage (see widget/NoorWidget.swift).
  // The page computes the times; this hands them to the small NoorWidget plugin in the app.
  const WIDGET_DAYS = 8;
  const WIDGET_KEYS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
  const WG = nativePlugin("NoorWidget");
  let lastWidgetJson = "";

  function pushWidget() {
    try {
      if (!WG || !window.Prayer || typeof window.Prayer.buildPrayerTimes !== "function") {
        if (typeof dlog === "function") {
          dlog("widget skipped WG=" + !!WG + " Prayer=" + !!window.Prayer);
          dlog("Plugins=" + Object.keys(cap.Plugins || {}).join(",") + " headers=" + (cap.PluginHeaders || []).map((h) => h.name).join(","));
        }
        return;
      }
      const base = new Date();
      const days = [];
      for (let d = 0; d < WIDGET_DAYS; d += 1) {
        const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d, 12, 0, 0);
        const times = window.Prayer.buildPrayerTimes(day);
        const row = {};
        WIDGET_KEYS.forEach((k) => {
          const v = times && times[k];
          if (v && !Number.isNaN(v.getTime())) row[k] = v.getTime();
        });
        days.push(row);
      }
      // buildPrayerTimes remembers the last date it was given; point it back at today.
      window.Prayer.buildPrayerTimes(new Date());
      const I18N = window.I18N;
      const names = {};
      WIDGET_KEYS.forEach((k) => {
        names[k] = I18N && typeof I18N.t === "function" ? I18N.t(k) : k;
      });
      const lang = I18N && I18N.getLang && I18N.getLang() === "en" ? "en" : "ar";
      const json = JSON.stringify({ lang, names, days });
      if (json === lastWidgetJson) return;
      lastWidgetJson = json;
      WG.setData({ json })
        .then((r) => typeof dlog === "function" && dlog("widget saved " + JSON.stringify(r)))
        .catch((err) => {
          console.warn("widget data not saved", err && err.message ? err.message : err);
          if (typeof dlog === "function") dlog("widget ERROR " + (err && err.message ? err.message : JSON.stringify(err)));
        });
    } catch (err) {
      console.warn("widget data failed", err);
    }
  }

  const MAX_PENDING = 60;
  const TEST_ID = 999999; // the Test button's notification; the schedule refresh must not cancel it
  let notificationsGranted = false;
  let queue = Promise.resolve();

  function emit(name) {
    window.dispatchEvent(new Event(name));
  }

  function refreshPermissions() {
    return LN.checkPermissions()
      .then((p) => {
        notificationsGranted = p.display === "granted";
      })
      .catch(() => {})
      .then(() => emit("native-permissions"));
  }

  // Asks iOS for notification permission the first time; resolves to true when allowed.
  function ensurePermission() {
    return LN.checkPermissions()
      .then((p) => (p.display === "prompt" || p.display === "prompt-with-rationale" ? LN.requestPermissions() : p))
      .then((p) => {
        notificationsGranted = p.display === "granted";
        emit("native-permissions");
        return notificationsGranted;
      });
  }

  function toNotification(row, id) {
    const n = {
      id,
      title: row.title || "NoorPrayer",
      body: row.body || "",
      schedule: { at: new Date(row.t), allowWhileIdle: true },
    };
    if (row.audio) n.sound = row.voice === "madinah" ? "adhan-madinah.caf" : "adhan-makkah.caf";
    return n;
  }

  function replaceSchedule(rows) {
    return LN.getPending()
      .then((res) => {
        const ours = (res.notifications || []).filter((x) => x.id !== TEST_ID);
        return ours.length ? LN.cancel({ notifications: ours.map((x) => ({ id: x.id })) }) : null;
      })
      .then(() => {
        const list = rows.slice(0, MAX_PENDING).map((r, i) => toNotification(r, i + 1));
        return list.length ? LN.schedule({ notifications: list }) : null;
      });
  }

  window.NoorNative = {
    // Returns right away with the number that will be scheduled; the work finishes in the background.
    schedule(json) {
      let rows = [];
      try {
        rows = JSON.parse(json) || [];
      } catch (_) {}
      const count = Math.min(rows.length, MAX_PENDING);
      pushWidget();
      queue = queue
        .then(() => (rows.length ? ensurePermission() : notificationsGranted))
        .then((granted) => (granted || !rows.length ? replaceSchedule(rows) : null))
        .catch((err) => console.error("ios schedule failed", err));
      return count;
    },

    permissions() {
      return JSON.stringify({ notifications: notificationsGranted });
    },

    requestPermissions() {
      ensurePermission().catch(refreshPermissions);
    },

    // Fires one alert 6 seconds after the user taps OK, so the phone can be locked first (iOS stays silent while the app is open).
    test(json) {
      let row = {};
      try {
        row = JSON.parse(json) || {};
      } catch (_) {}
      ensurePermission()
        .then((granted) => {
          if (!granted) {
            alert(MSG_OFF);
            return null;
          }
          alert(MSG_TEST);
          row.t = Date.now() + 6000;
          return LN.schedule({ notifications: [toNotification(row, TEST_ID)] });
        })
        .catch((err) => alert("Notification error: " + (err && err.message ? err.message : err)));
    },

    // "Ad privacy choices" button in Settings: shown when Google's consent message says it must be reachable.
    privacyOptionsRequired() {
      return privacyRequired;
    },
    showPrivacyOptions() {
      if (!AD) return;
      AD.showPrivacyOptionsForm()
        .then(() => startAds())
        .catch((err) => console.warn("privacy options failed", err && err.message ? err.message : err));
    },
  };


  // ---- Ads (Google AdMob) ----------------------------------------------------------------------
  // One small banner at the bottom of the main screen, like the Android app. Order follows Google's rules:
  // 1) ask for consent (the EEA/UK message is set up in AdMob), 2) Apple's tracking prompt, 3) start the ads SDK,
  // 4) show the banner. No ad is requested until consent allows it. Ads never appear in notifications.
  const AD = nativePlugin("AdMob");
  const BANNER_ID = "ca-app-pub-6027295757206386/1883912286"; // CI swaps in Google's sample banner for test builds
  // TEMPORARY diagnostic (TestFlight only): collect what the ads / widget steps did and show it on screen.
  const DBG = [];
  function dlog(m) {
    DBG.push(((Date.now() - T0) / 1000).toFixed(1) + "s " + m);
  }
  const T0 = Date.now();
  setTimeout(() => alert("Ads diagnostic 1\n" + DBG.join("\n")), 12000);
  setTimeout(() => alert("Ads diagnostic 2\n" + DBG.join("\n")), 40000);
  let privacyRequired = false;
  let adsRunning = false;
  let adsStarted = false;
  let adListeners = false;

  function setAdHeight(h) {
    document.documentElement.style.setProperty("--ad-h", (Number(h) > 0 ? Math.round(Number(h)) : 0) + "px");
  }

  async function startAds() {
    if (!AD) dlog("AD plugin missing; Plugins=" + Object.keys(cap.Plugins || {}).join(","));
    if (!AD || adsRunning) return;
    adsRunning = true;
    dlog("startAds begin");
    try {
      let info;
      try {
        info = await AD.requestConsentInfo();
        dlog("consent " + JSON.stringify(info));
      } catch (consentErr) {
        dlog("consent FAILED: " + (consentErr && consentErr.message ? consentErr.message : JSON.stringify(consentErr)));
        info = { status: "UNKNOWN", isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: "NOT_REQUIRED", failed: true };
      }
      if (info.isConsentFormAvailable && info.status === "REQUIRED") info = await AD.showConsentForm();
      privacyRequired = info.privacyOptionsRequirementStatus === "REQUIRED";
      window.dispatchEvent(new Event("native-ads"));

      // Apple's "Allow tracking?" prompt (asked once; the answer only changes how personalised the ads are).
      const att = await AD.trackingAuthorizationStatus();
      dlog("att " + JSON.stringify(att));
      if (att && att.status === "notDetermined") {
        await AD.requestTrackingAuthorization();
        dlog("att asked");
      }

      if (!info.canRequestAds) {
        dlog("canRequestAds=false");
        return; // the user's consent choice says no ads yet
      }
      if (adsStarted) return;
      adsStarted = true;
      await AD.initialize({});
      dlog("initialized");
      if (!adListeners) {
        adListeners = true;
        AD.addListener("bannerAdSizeChanged", (size) => {
          dlog("size " + JSON.stringify(size));
          setAdHeight(size && size.height);
        });
        AD.addListener("bannerAdFailedToLoad", (e) => {
          dlog("FAILED TO LOAD " + JSON.stringify(e));
          setAdHeight(0);
        });
        AD.addListener("bannerAdLoaded", () => dlog("banner loaded"));
      }
      await AD.showBanner({ adId: BANNER_ID, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, npa: !!info.failed });
      dlog("showBanner returned, id=" + BANNER_ID);
    } catch (err) {
      adsStarted = false;
      setAdHeight(0);
      dlog("ERROR " + (err && err.message ? err.message : JSON.stringify(err)));
      console.warn("ads not started", err && err.message ? err.message : err);
    } finally {
      adsRunning = false;
    }
  }

  // ---- Screen layout ----------------------------------------------------------------------------
  // The web view runs full screen (contentInset "never"), so keep the page clear of the status bar / notch
  // and the home bar, and keep the sticky header below the status bar when scrolling.
  const style = document.createElement("style");
  style.textContent =
    "body{padding-top:calc(12px + env(safe-area-inset-top)) !important;padding-bottom:calc(36px + env(safe-area-inset-bottom) + var(--ad-h, 0px)) !important}" +
    ".header-shell{top:env(safe-area-inset-top) !important}" +
    'body::before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top);background:var(--bg);z-index:30;pointer-events:none}';
  document.head.appendChild(style);

  // Status bar text: dark on the light themes, light on the dark "midnight" theme.
  const SB = nativePlugin("StatusBar");
  function applyStatusBar() {
    if (!SB) return;
    const dark = document.body && document.body.getAttribute("data-theme") === "midnight";
    SB.setStyle({ style: dark ? "DARK" : "LIGHT" }).catch(() => {});
  }
  applyStatusBar();
  if (typeof MutationObserver === "function" && document.body) {
    new MutationObserver(applyStatusBar).observe(document.body, { attributes: true, attributeFilter: ["data-theme"] });
  }

  const noteEl = document.getElementById("push-status");
  if (noteEl && typeof MutationObserver === "function") new MutationObserver(patchNote).observe(noteEl, { childList: true, characterData: true, subtree: true });
  patchNote();

  // Ask for notification permission on first launch (iOS shows its prompt only once).
  // Ads start after that prompt is answered, so two system prompts never appear at once.
  ensurePermission()
    .catch(refreshPermissions)
    .then(() => setTimeout(startAds, 800));
  // Coming back from Settings after granting permission.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      refreshPermissions();
      if (!adsStarted) startAds(); // e.g. the first try failed because the phone was offline
    }
  });
})();
