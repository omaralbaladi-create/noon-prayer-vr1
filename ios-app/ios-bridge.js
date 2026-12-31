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
  // File storage for offline Quran recitation (used by assets/js/quran.js).
  window.NoorFS = nativePlugin("Filesystem");
  // Location: a web view's own navigator.geolocation asks "localhost would like to use your location" again on every
  // launch. The native plugin uses the iPhone's app permission, which iOS asks for once and remembers.
  const GEO = nativePlugin("Geolocation");
  if (GEO) {
    const nativeGetPosition = (onOk, onErr, options) => {
      const o = options || {};
      GEO.getCurrentPosition({
        enableHighAccuracy: !!o.enableHighAccuracy,
        timeout: o.timeout || 10000,
        maximumAge: o.maximumAge || 0,
      }).then(
        (pos) => onOk && onOk(pos),
        (err) => {
          console.warn("location failed", err && err.code, err && err.message);
          if (onErr) onErr({ code: 2, message: (err && err.message) || "location failed" });
        }
      );
    };
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition: nativeGetPosition },
    });
  }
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
      if (!WG || !window.Prayer || typeof window.Prayer.buildPrayerTimes !== "function") return;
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
      WG.setData({ json }).catch((err) => console.warn("widget data not saved", err && err.message ? err.message : err));
    } catch (err) {
      console.warn("widget data failed", err);
    }
  }

  const MAX_PENDING = 60;
  const TEST_ID = 999999; // the Test button's notification; the schedule refresh must not cancel it
  let notificationsGranted = false;
  let permissionState = ""; // "granted", "denied" or "prompt" (not asked yet); empty until iOS has answered
  let queue = Promise.resolve();

  function emit(name) {
    window.dispatchEvent(new Event(name));
  }

  // Parts switched off for NoorPrayer in the iPhone's Settings although notifications are allowed.
  let partsOff = [];
  function refreshParts() {
    partsOff = notificationsGranted ? partsOff : [];
    if (!WG || !notificationsGranted) return Promise.resolve();
    return WG.notificationStatus()
      .then((s) => {
        partsOff = ["banners", "sounds", "lockScreen"].filter((k) => s[k] === false);
        if (s.summary === true) partsOff.push("summary");
      })
      .catch(() => {});
  }

  function refreshPermissions() {
    return LN.checkPermissions()
      .then((p) => {
        permissionState = p.display;
        notificationsGranted = p.display === "granted";
      })
      .catch(() => {})
      .then(refreshParts)
      .then(() => emit("native-permissions"));
  }

  // Asks iOS for notification permission the first time; resolves to true when allowed.
  function ensurePermission() {
    return LN.checkPermissions()
      .then((p) => (p.display === "prompt" || p.display === "prompt-with-rationale" ? LN.requestPermissions() : p))
      .then((p) => {
        permissionState = p.display;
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

  function openNotificationSettings() {
    if (WG) WG.openNotificationSettings().catch((err) => console.warn("settings not opened", err && err.message ? err.message : err));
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
      return JSON.stringify({ notifications: notificationsGranted, state: permissionState, off: partsOff });
    },

    // Resolves to the town's name, or "" when it is not known.
    cityName(lat, lng, lang) {
      if (!WG) return Promise.resolve("");
      return WG.cityName({ lat, lng, lang })
        .then((r) => (r && r.name) || "")
        .catch(() => "");
    },

    requestPermissions() {
      return ensurePermission().catch(() => refreshPermissions().then(() => notificationsGranted));
    },

    // iOS asks only once; after a "no" the switch is in the iPhone's Settings.
    openNotificationSettings,

    // Fires one alert 6 seconds after the user taps OK, so the phone can be locked first (iOS stays silent while the app is open).
    test(json) {
      let row = {};
      try {
        row = JSON.parse(json) || {};
      } catch (_) {}
      ensurePermission()
        .then((granted) => {
          if (!granted) {
            if (confirm(MSG_OFF)) openNotificationSettings();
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
  let privacyRequired = false;
  let adsRunning = false;
  let adsStarted = false;
  let adListeners = false;

  let adHeight = 0;
  let adsSuspended = false;

  function setAdHeight(h) {
    adHeight = Number(h) > 0 ? Math.round(Number(h)) : 0;
    document.documentElement.style.setProperty("--ad-h", (adsSuspended ? 0 : adHeight) + "px");
  }

  // The Quran and Azkar screens ask for no ad while they are open (see watchReaderForAds in quran.js).
  window.NoorAds = {
    suspend() {
      adsSuspended = true;
      document.documentElement.style.setProperty("--ad-h", "0px");
      // Remove, not hide: a banner that is still loading cannot be hidden, and would appear over the Quran once loaded.
      if (AD && adsStarted) {
        adsStarted = false;
        AD.removeBanner().catch(() => {});
      }
    },
    resume() {
      adsSuspended = false;
      setAdHeight(0); // the new banner reports its own height
      if (adsAllowed) setTimeout(startAds, 800); // a new banner, once the person has settled on another screen
    },
  };

  async function startAds() {
    // Nothing about ads (consent, tracking question, banner) may appear with the Quran or the Azkar: wait until the person leaves them.
    if (!AD || adsRunning || adsStarted || adsSuspended) return;
    adsRunning = true;
    try {
      let info;
      try {
        info = await AD.requestConsentInfo();
      } catch (consentErr) {
        // code=4: no consent message is set up for this app in AdMob yet. Carry on with non-personalised ads.
        // Any other failure (e.g. offline): no ads this time, we try again next time the app opens.
        const msg = consentErr && consentErr.message ? consentErr.message : "";
        if (!/code=4\b/.test(msg)) throw consentErr;
        info = { status: "UNKNOWN", isConsentFormAvailable: false, canRequestAds: true, privacyOptionsRequirementStatus: "NOT_REQUIRED", noForm: true };
      }
      if (adsSuspended) return;
      if (info.isConsentFormAvailable && info.status === "REQUIRED") info = await AD.showConsentForm();
      privacyRequired = info.privacyOptionsRequirementStatus === "REQUIRED";
      window.dispatchEvent(new Event("native-ads"));

      // Apple's "Allow tracking?" prompt (asked once; the answer only changes how personalised the ads are).
      const att = await AD.trackingAuthorizationStatus();
      if (adsSuspended) return;
      if (att && att.status === "notDetermined") await AD.requestTrackingAuthorization();

      if (!info.canRequestAds) return; // the user's consent choice says no ads yet
      await AD.initialize({});
      if (adsSuspended) return;
      adsStarted = true;
      if (!adListeners) {
        adListeners = true;
        AD.addListener("bannerAdSizeChanged", (size) => {
          setAdHeight(size && size.height);
          if (adsSuspended && size && size.height > 0) AD.removeBanner().catch(() => {}); // safety net
        });
        AD.addListener("bannerAdFailedToLoad", () => setAdHeight(0));
      }
      await AD.showBanner({ adId: BANNER_ID, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0, npa: !!info.noForm });
      if (adsSuspended) AD.removeBanner().catch(() => {}); // the Quran or Azkar is open right now
    } catch (err) {
      adsStarted = false;
      setAdHeight(0);
      console.warn("ads not started", err && err.message ? err.message : err);
    } finally {
      adsRunning = false;
    }
  }

  // ---- Screen layout ----------------------------------------------------------------------------
  // The web view runs full screen (contentInset "never"), so keep the page clear of the status bar / notch
  // and the home bar. The header scrolls with the page; a slim bar slides in below the status bar when scrolling up.
  const style = document.createElement("style");
  style.textContent =
    "body{padding-top:calc(12px + env(safe-area-inset-top)) !important;padding-bottom:calc(36px + env(safe-area-inset-bottom) + var(--ad-h, 0px)) !important}" +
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

  // Apple's notification question belongs to the welcome (assets/js/welcome.js) or the alert switches, not to launch.
  // Ads, with their own consent and tracking questions, wait until the welcome is finished.
  let adsAllowed = false;
  refreshPermissions();
  document.addEventListener("DOMContentLoaded", () => {
    const go = (delay) => setTimeout(() => {
      adsAllowed = true;
      startAds();
    }, delay);
    // DOMContentLoaded also runs the app's own init, which starts the welcome; look one tick later.
    setTimeout(() => {
      const inWelcome = !!document.getElementById("welcome");
      if (window.Welcome) window.Welcome.whenDone(() => go(inWelcome ? 4000 : 800));
      else go(800);
    }, 0);
  });
  // Coming back from Settings after granting permission.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      refreshPermissions();
      if (adsAllowed && !adsStarted) startAds(); // e.g. the first try failed because the phone was offline
    }
  });
})();
