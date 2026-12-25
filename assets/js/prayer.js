(function () {
  const prayerKeys = ["fajr", "sunrise", "dhuhr", "asr", "sunset", "maghrib", "isha", "midnight"];

  const DEFAULT_CONFIG = {
    location: {
      lat: 24.7136,
      lng: 46.6753
    },
    settings: {
      calcMethod: "Makkah",
      asrMethod: "standard",
      highLatitudeRule: "NightMiddle",
      midnightMode: "",
      ramadanMode: false,
      offsets: {
        fajr: 0,
        sunrise: 0,
        dhuhr: 0,
        asr: 0,
        maghrib: 0,
        isha: 0,
        midnight: 0
      },
      customCalc: {
        fajr: "",
        maghrib: "",
        isha: "",
        midnight: ""
      },
      iqamah: {
        fajr: "",
        dhuhr: "",
        asr: "",
        maghrib: "",
        isha: ""
      }
    },
    ui: {
      currentMonthOffset: 0
    }
  };

  function deepMerge(target, source) {
    const out = Array.isArray(target) ? target.slice() : { ...target };
    if (!source || typeof source !== "object") return out;

    Object.keys(source).forEach((key) => {
      const sourceVal = source[key];
      const targetVal = out[key];

      if (
        sourceVal &&
        typeof sourceVal === "object" &&
        !Array.isArray(sourceVal) &&
        targetVal &&
        typeof targetVal === "object" &&
        !Array.isArray(targetVal)
      ) {
        out[key] = deepMerge(targetVal, sourceVal);
      } else {
        out[key] = sourceVal;
      }
    });

    return out;
  }

  function loadConfig() {
    let saved = {};
    try {
      const raw = localStorage.getItem("prayerConfig");
      if (raw) saved = JSON.parse(raw) || {};
    } catch (_) {}

    const merged = deepMerge(DEFAULT_CONFIG, saved || {});
    window.PRAYER_CONFIG = merged;
    return merged;
  }

  function saveConfig() {
    try {
      localStorage.setItem("prayerConfig", JSON.stringify(window.PRAYER_CONFIG));
    } catch (_) {}
  }

  loadConfig();

  const prayerNames = {
    ar: {
      fajr: "الفجر",
      sunrise: "الشروق",
      dhuhr: "الظهر",
      asr: "العصر",
      sunset: "الغروب",
      maghrib: "المغرب",
      isha: "العشاء",
      midnight: "منتصف الليل"
    },
    en: {
      fajr: "Fajr",
      sunrise: "Sunrise",
      dhuhr: "Dhuhr",
      asr: "Asr",
      sunset: "Sunset",
      maghrib: "Maghrib",
      isha: "Isha",
      midnight: "Midnight"
    }
  };

  const calcMethodLabels = {
    ar: {
      MWL: "رابطة العالم الإسلامي",
      ISNA: "أمريكا الشمالية",
      Egypt: "الهيئة المصرية",
      Makkah: "أم القرى",
      Karachi: "كراتشي",
      Tehran: "طهران",
      Jafari: "الجعفري",
      Dubai: "دبي",
      Qatar: "قطر",
      Kuwait: "الكويت",
      Singapore: "سنغافورة",
      Malaysia: "ماليزيا (جاكيم)",
      Turkey: "تركيا",
      Custom: "مخصص"
    },
    en: {
      MWL: "Muslim World League",
      ISNA: "Islamic Society of North America",
      Egypt: "Egyptian General Authority of Survey",
      Makkah: "Umm al-Qura, Makkah",
      Karachi: "University of Islamic Sciences, Karachi",
      Tehran: "Institute of Geophysics, University of Tehran",
      Jafari: "Jafari",
      Dubai: "Dubai",
      Qatar: "Qatar",
      Kuwait: "Kuwait",
      Singapore: "Singapore",
      Malaysia: "Malaysia (JAKIM)",
      Turkey: "Turkey",
      Custom: "Custom"
    }
  };

  const METHODS = {
    MWL: { fajr: 18, isha: 17, maghrib: "sunset", midnight: "Standard" },
    ISNA: { fajr: 15, isha: 15, maghrib: "sunset", midnight: "Standard" },
    Egypt: { fajr: 19.5, isha: 17.5, maghrib: "sunset", midnight: "Standard" },
    Makkah: { fajr: 18.5, isha: "90 min", maghrib: "sunset", midnight: "Standard" },
    Karachi: { fajr: 18, isha: 18, maghrib: "sunset", midnight: "Standard" },
    Tehran: { fajr: 17.7, isha: 14, maghrib: 4.5, midnight: "Jafari" },
    Jafari: { fajr: 16, isha: 14, maghrib: 4, midnight: "Jafari" },
    Dubai: { fajr: 18.2, isha: 18.2, maghrib: "sunset", midnight: "Standard", adjust: { sunrise: -3, dhuhr: 3, asr: 3, maghrib: 3 } },
    Qatar: { fajr: 18, isha: "90 min", maghrib: "sunset", midnight: "Standard" },
    Kuwait: { fajr: 18, isha: 17.5, maghrib: "sunset", midnight: "Standard" },
    Singapore: { fajr: 20, isha: 18, maghrib: "sunset", midnight: "Standard", adjust: { dhuhr: 1 }, roundUp: true },
    // Malaysia uses 18 degrees for Fajr since 2019 (20 before).
    Malaysia: { fajr: 18, isha: 18, maghrib: "sunset", midnight: "Standard", adjust: { dhuhr: 1 }, roundUp: true },
    Turkey: { fajr: 18, isha: 17, maghrib: "sunset", midnight: "Standard", adjust: { sunrise: -7, dhuhr: 5, asr: 4, maghrib: 7 } },
    Custom: { fajr: 18, isha: 17, maghrib: "sunset", midnight: "Standard" }
  };

  const monthNames = {
    ar: [
      "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
      "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    ],
    en: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ]
  };

  const weekdayNames = {
    ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  };

  function lang() {
    return window.I18N?.getLang?.() === "en" ? "en" : "ar";
  }

  function t(key, fallbackAr, fallbackEn) {
    if (window.I18N?.t) {
      const value = window.I18N.t(key);
      if (value && value !== key) return value;
    }
    return lang() === "en" ? fallbackEn : fallbackAr;
  }

  function prayerLabel(key) {
    return prayerNames[lang()]?.[key] || key;
  }

  function getCalcMethodLabel(method) {
    return calcMethodLabels[lang()]?.[method] || method;
  }

  function deg2rad(d) {
    return (d * Math.PI) / 180;
  }

  function rad2deg(r) {
    return (r * 180) / Math.PI;
  }

  function sinDeg(d) {
    return Math.sin(deg2rad(d));
  }

  function cosDeg(d) {
    return Math.cos(deg2rad(d));
  }

  function arcsinDeg(x) {
    return rad2deg(Math.asin(x));
  }

  function arccosDeg(x) {
    return rad2deg(Math.acos(x));
  }

  function arctan2Deg(y, x) {
    return rad2deg(Math.atan2(y, x));
  }

  function fixAngle(a) {
    a = a - 360 * Math.floor(a / 360);
    return a < 0 ? a + 360 : a;
  }

  function fixHour(h) {
    h = h - 24 * Math.floor(h / 24);
    return h < 0 ? h + 24 : h;
  }

  function getConfig() {
    if (!window.PRAYER_CONFIG) {
      return loadConfig();
    }
    return window.PRAYER_CONFIG;
  }

  function getLocation() {
    const cfg = getConfig();
    const lat = Number(cfg?.location?.lat);
    const lng = Number(cfg?.location?.lng);
    return {
      lat: Number.isFinite(lat) ? lat : 24.7136,
      lng: Number.isFinite(lng) ? lng : 46.6753
    };
  }

  function getSettings() {
    return getConfig().settings || DEFAULT_CONFIG.settings;
  }

  function getTimeZoneHours(date) {
    return -date.getTimezoneOffset() / 60;
  }

  function getJulianDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    let y = year;
    let m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }

    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);

    return Math.floor(365.25 * (y + 4716))
      + Math.floor(30.6001 * (m + 1))
      + day + B - 1524.5;
  }

  function sunPosition(jd) {
    const d = jd - 2451545.0;
    const g = fixAngle(357.529 + 0.98560028 * d);
    const q = fixAngle(280.459 + 0.98564736 * d);
    const L = fixAngle(q + 1.915 * sinDeg(g) + 0.020 * sinDeg(2 * g));
    const e = 23.439 - 0.00000036 * d;

    const RA = fixHour(arctan2Deg(cosDeg(e) * sinDeg(L), cosDeg(L)) / 15);
    const decl = arcsinDeg(sinDeg(e) * sinDeg(L));
    const eqt = q / 15 - RA;

    return { declination: decl, equation: eqt };
  }

  function midDay(jd, timeZone, lng) {
    const sp = sunPosition(jd);
    return fixHour(12 + timeZone - lng / 15 - sp.equation);
  }

  function timeForAngle(angleBelowHorizon, jd, lat, lng, timeZone, direction) {
    const sp = sunPosition(jd);
    const decl = sp.declination;
    const noon = midDay(jd, timeZone, lng);

    const numerator = -sinDeg(angleBelowHorizon) - sinDeg(decl) * sinDeg(lat);
    const denominator = cosDeg(decl) * cosDeg(lat);
    const ratio = numerator / denominator;

    if (ratio < -1 || ratio > 1) return null;

    const delta = arccosDeg(ratio) / 15;
    return noon + (direction === "ccw" ? -delta : delta);
  }

  function asrAngle(step, lat, decl) {
    return -rad2deg(Math.atan(1 / (step + Math.tan(Math.abs(deg2rad(lat - decl))))));
  }

  function asrTime(step, jd, lat, lng, timeZone) {
    const decl = sunPosition(jd).declination;
    return timeForAngle(asrAngle(step, lat, decl), jd, lat, lng, timeZone, "cw");
  }

  function hoursToDate(baseDate, hours) {
    if (hours == null || !Number.isFinite(hours)) return null;
    const date = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 0, 0, 0, 0);
    date.setMinutes(Math.round(fixHour(hours) * 60));
    return date;
  }

  function addMinutes(date, minutes) {
    return new Date(date.getTime() + minutes * 60000);
  }

  function differenceHours(later, earlier) {
    return (later.getTime() - earlier.getTime()) / 3600000;
  }

  function nightPortion(angle, nightHours, mode) {
    if (mode === "AngleBased") return (angle / 60) * nightHours;
    if (mode === "OneSeventh") return nightHours / 7;
    return nightHours / 2;
  }

  function getHighLatitudeMode() {
    return getSettings().highLatitudeRule || "NightMiddle";
  }

  function getMidnightMode(methodParams) {
    const mode = getSettings().midnightMode;
    if (mode) return mode;
    return methodParams.midnight || "Standard";
  }

  function safeOffset(key) {
    const n = Number(getSettings()?.offsets?.[key] || 0);
    return Number.isFinite(n) ? n : 0;
  }

  function getBaseMethodName() {
    return getSettings().calcMethod || "Makkah";
  }

  function parseCustomValue(value, fallback) {
    if (value == null || value === "") return fallback;
    if (typeof value === "number") return value;

    const str = String(value).trim();

    if (/^\d+(\.\d+)?$/.test(str)) return Number(str);
    if (/^\d+\s*min$/i.test(str)) return str.replace(/\s+/g, " ");
    if (str.toLowerCase() === "sunset") return "sunset";
    if (str === "Standard" || str === "Jafari") return str;

    return fallback;
  }

  function parseMethodParams() {
    const methodName = getBaseMethodName();
    const base = METHODS[methodName] || METHODS.Makkah;
    const custom = getSettings().customCalc || {};

    return {
      methodName,
      fajr: parseCustomValue(custom.fajr, base.fajr),
      isha: parseCustomValue(custom.isha, base.isha),
      maghrib: parseCustomValue(custom.maghrib, base.maghrib),
      midnight: parseCustomValue(custom.midnight, base.midnight)
    };
  }

  // Hijri month/day/year (Umm al-Qura calendar, the one Saudi Arabia uses)
  let hijriFormatter = null;
  function hijriParts(date) {
    try {
      if (!hijriFormatter) {
        hijriFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
          day: "numeric",
          month: "numeric",
          year: "numeric"
        });
      }
      const parts = {};
      hijriFormatter.formatToParts(date).forEach((p) => {
        if (p.type === "day" || p.type === "month" || p.type === "year") parts[p.type] = Number(p.value);
      });
      return parts.month ? parts : null;
    } catch (_) {
      return null;
    }
  }

  function isHijriRamadan(date) {
    const h = hijriParts(date);
    return !!h && h.month === 9;
  }

  // The date currently being computed, so Ramadan is detected per day (also for month/Ramadan tables).
  let calcDate = null;

  // On: the user switched it on, or the day being computed is in Ramadan (Umm al-Qura Isha is 120 min then).
  function isRamadanMode() {
    if (getSettings().ramadanMode) return true;
    return calcDate ? isHijriRamadan(calcDate) : false;
  }

  function resolveFixedMinutes(value, prayerName) {
    if (typeof value === "number") return null;
    if (typeof value !== "string") return null;

    if (value === "90 min") {
      if (prayerName === "isha" && getBaseMethodName() === "Makkah") {
        return isRamadanMode() ? 120 : 90;
      }
      return 90;
    }

    const match = value.match(/^(\d+)\s*min$/i);
    if (match) return Number(match[1]);

    return null;
  }

  function adjustHighLatTime(target, base, angle, nightHours, direction) {
    if (!base) return target;
    const mode = getHighLatitudeMode();
    const limit = nightPortion(angle, nightHours, mode);

    if (target == null) {
      return direction === "ccw" ? addMinutes(base, -limit * 60) : addMinutes(base, limit * 60);
    }

    const diff = Math.abs(differenceHours(target, base));
    if (diff > limit) {
      return direction === "ccw" ? addMinutes(base, -limit * 60) : addMinutes(base, limit * 60);
    }

    return target;
  }

  // Official per-method corrections (minutes), e.g. Diyanet (Turkey) and the UAE's
  // General Authority of Islamic Affairs (Dubai), applied before the user's own offsets.
  function applyMethodAdjustments(times) {
    const base = METHODS[getBaseMethodName()];
    if (!base) return times;

    const out = {};
    Object.keys(times).forEach((key) => {
      let value = times[key];
      if (value) {
        const delta = base.adjust && base.adjust[key];
        if (delta) value = addMinutes(value, delta);
        if (base.roundUp && key !== "midnight") {
          // Round up to the next whole minute (official practice for Singapore).
          const ms = value.getTime();
          value = new Date(Math.ceil(ms / 60000) * 60000);
        }
      }
      out[key] = value;
    });
    return out;
  }

  function applyOffsets(times) {
    const adjusted = {};
    Object.keys(times).forEach((key) => {
      adjusted[key] = times[key] ? addMinutes(times[key], safeOffset(key)) : null;
    });
    return adjusted;
  }

  function computeRawFajrOnly(date, lat, lng) {
    const params = parseMethodParams();
    if (typeof params.fajr !== "number") return null;
    const timeZone = getTimeZoneHours(date);
    const jd = getJulianDate(date);
    const fajrH = timeForAngle(params.fajr, jd, lat, lng, timeZone, "ccw");
    return hoursToDate(date, fajrH);
  }

  function computeRawTimes(dateInput) {
    const date = new Date(dateInput);
    calcDate = date;
    const { lat, lng } = getLocation();
    const timeZone = getTimeZoneHours(date);
    const jd = getJulianDate(date);
    const params = parseMethodParams();
    const settings = getSettings();

    const dhuhrH = midDay(jd, timeZone, lng);
    const sunriseH = timeForAngle(0.833, jd, lat, lng, timeZone, "ccw");
    const sunsetH = timeForAngle(0.833, jd, lat, lng, timeZone, "cw");
    const asrStep = settings.asrMethod === "hanafi" ? 2 : 1;
    const asrH = asrTime(asrStep, jd, lat, lng, timeZone);

    const fajrH = typeof params.fajr === "number"
      ? timeForAngle(params.fajr, jd, lat, lng, timeZone, "ccw")
      : null;

    let maghribH = sunsetH;
    if (typeof params.maghrib === "number") {
      maghribH = timeForAngle(params.maghrib, jd, lat, lng, timeZone, "cw");
    }

    let ishaH = null;
    if (typeof params.isha === "number") {
      ishaH = timeForAngle(params.isha, jd, lat, lng, timeZone, "cw");
    }

    let times = {
      fajr: hoursToDate(date, fajrH),
      sunrise: hoursToDate(date, sunriseH),
      dhuhr: hoursToDate(date, dhuhrH),
      asr: hoursToDate(date, asrH),
      sunset: hoursToDate(date, sunsetH),
      maghrib: hoursToDate(date, maghribH),
      isha: hoursToDate(date, ishaH)
    };

    const ishaFixed = resolveFixedMinutes(params.isha, "isha");
    if (ishaFixed != null && times.maghrib) {
      times.isha = addMinutes(times.maghrib, ishaFixed);
    }

    const maghribFixed = resolveFixedMinutes(params.maghrib, "maghrib");
    if (maghribFixed != null && times.sunset) {
      times.maghrib = addMinutes(times.sunset, maghribFixed);
    }

    const nextDate = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    const nextSunrise = hoursToDate(
      nextDate,
      timeForAngle(0.833, getJulianDate(nextDate), lat, lng, getTimeZoneHours(nextDate), "ccw")
    );

    if (times.sunset && nextSunrise) {
      const nightHours = differenceHours(nextSunrise, times.sunset) < 0
        ? differenceHours(addMinutes(nextSunrise, 24 * 60), times.sunset)
        : differenceHours(nextSunrise, times.sunset);

      if (typeof params.fajr === "number" && times.sunrise) {
        times.fajr = adjustHighLatTime(times.fajr, times.sunrise, params.fajr, nightHours, "ccw");
      }

      if (typeof params.isha === "number" && times.sunset) {
        times.isha = adjustHighLatTime(times.isha, times.sunset, params.isha, nightHours, "cw");
      }

      if (typeof params.maghrib === "number" && times.sunset) {
        times.maghrib = adjustHighLatTime(times.maghrib, times.sunset, params.maghrib, nightHours, "cw");
      }
    }

    let midnight = null;
    if (times.sunset) {
      if (getMidnightMode(params) === "Jafari") {
        const nextFajrRaw = computeRawFajrOnly(nextDate, lat, lng);
        if (nextFajrRaw) {
          let end = nextFajrRaw;
          if (end <= times.sunset) end = addMinutes(end, 24 * 60);
          midnight = new Date(times.sunset.getTime() + (end.getTime() - times.sunset.getTime()) / 2);
        }
      } else if (nextSunrise) {
        let end = nextSunrise;
        if (end <= times.sunset) end = addMinutes(end, 24 * 60);
        midnight = new Date(times.sunset.getTime() + (end.getTime() - times.sunset.getTime()) / 2);
      }
    }

    times.midnight = midnight;
    return applyOffsets(applyMethodAdjustments(times));
  }

  function buildPrayerTimes(dateInput) {
    return computeRawTimes(dateInput);
  }

  function formatTime(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "--:--";
    return new Intl.DateTimeFormat(lang() === "en" ? "en-US" : "ar-SA", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    }).format(date);
  }

  function formatDateLabel(date) {
    const l = lang();
    if (l === "en") {
      return `${weekdayNames.en[date.getDay()]}, ${monthNames.en[date.getMonth()]} ${date.getDate()}`;
    }
    return `${weekdayNames.ar[date.getDay()]} ${date.getDate()} ${monthNames.ar[date.getMonth()]}`;
  }

  function formatMonthLabel(date) {
    const l = lang();
    return l === "en"
      ? `${monthNames.en[date.getMonth()]} ${date.getFullYear()}`
      : `${monthNames.ar[date.getMonth()]} ${date.getFullYear()}`;
  }

  function getMonthDateFromOffset() {
    const offset = Number(getConfig()?.ui?.currentMonthOffset || 0);
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + offset, 1);
  }

  function getIqamahLabel(key) {
    const raw = getSettings()?.iqamah?.[key];
    if (!raw) return t("iqamahDisabled", "غير مفعلة", "Disabled");
    return raw;
  }

  function getUpcomingPrayer(now, times) {
    const ordered = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
    for (const key of ordered) {
      const val = times[key];
      if (val && val > now) {
        return { key, time: val };
      }
    }

    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tomorrowTimes = buildPrayerTimes(tomorrow);
    return { key: "fajr", time: tomorrowTimes.fajr };
  }

  function formatCountdown(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateMetaChips() {
    const methodChip = document.getElementById("method-chip");
    const asrChip = document.getElementById("asr-chip");
    const iqamahChip = document.getElementById("iqamah-chip");

    const settings = getSettings();
    const method = getBaseMethodName();
    const asrMode = settings.asrMethod === "hanafi"
      ? t("hanafi", "حنفي", "Hanafi")
      : t("standard", "قياسي", "Standard");

    if (methodChip) {
      methodChip.textContent =
        lang() === "en"
          ? `Method: ${getCalcMethodLabel(method)}`
          : `الطريقة: ${getCalcMethodLabel(method)}`;
    }

    if (asrChip) {
      asrChip.textContent =
        lang() === "en"
          ? `Asr: ${asrMode}`
          : `العصر: ${asrMode}`;
    }

    if (iqamahChip) {
      const enabled = ["fajr", "dhuhr", "asr", "maghrib", "isha"].some(
        (k) => (settings?.iqamah?.[k] || "").trim()
      );
      iqamahChip.textContent =
        lang() === "en"
          ? `Iqamah: ${enabled ? "Enabled" : "Disabled"}`
          : `الإقامة: ${enabled ? "مفعلة" : "غير مفعلة"}`;
    }
  }

  function updateHijriAndDate(today) {
    const el = document.getElementById("hijri-date");
    if (!el) return;

    const gregorianText = formatDateLabel(today);

    try {
      const hijri = window.Utils.getHijriApprox(today);

      el.textContent = hijri ? `${gregorianText} • ${hijri}` : gregorianText;
    } catch (_) {
      el.textContent = gregorianText;
    }
  }

  function sameDay(a, b) {
    return (
      a &&
      b &&
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  let lastPaintKey = "";

  function dayKey(date) {
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  }

  function paintSchedule(now, times, upcoming) {
    const list = document.getElementById("prayer-list");
    if (!list) return;

    list.innerHTML = "";

    ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].forEach((key) => {
      const row = document.createElement("div");
      row.className = "prayer-row";

      const timeValue = times[key];
      const isNext = upcoming.key === key && sameDay(timeValue, upcoming.time);
      const iqamah = key === "sunrise" ? "" : getIqamahLabel(key);

      row.innerHTML = `
        <div class="prayer-row-main ${isNext ? "active" : ""}">
          <div class="prayer-row-name">${prayerLabel(key)}</div>
          <div class="prayer-row-time">${formatTime(timeValue)}</div>
        </div>
        <div class="prayer-row-sub">
          ${key === "sunrise" ? "" : (lang() === "en" ? `Iqamah: ${iqamah}` : `الإقامة: ${iqamah}`)}
        </div>
      `;
      list.appendChild(row);
    });

    updateMetaChips();
    updateHijriAndDate(now);
  }

  function paintCountdown(now, upcoming) {
    const nextPrayerTitle = document.getElementById("next-prayer-title");
    const nextPrayerSub = document.getElementById("next-prayer-sub");
    const countdown = document.getElementById("countdown-timer");

    if (nextPrayerTitle) nextPrayerTitle.textContent = prayerLabel(upcoming.key);

    if (nextPrayerSub && upcoming.time) {
      nextPrayerSub.textContent = `${formatTime(upcoming.time)} • ${formatDateLabel(upcoming.time)}`;
    }

    if (countdown && upcoming.time) {
      countdown.textContent = formatCountdown(upcoming.time - now);
    }
  }

  // One tick does everything: the countdown every second, and the schedule list
  // whenever the next prayer, the calendar day or the language changes.
  function tickPrayer(force) {
    if (!document.getElementById("prayer-list")) return;

    const now = new Date();
    const times = buildPrayerTimes(now);
    const upcoming = getUpcomingPrayer(now, times);

    const key = [
      dayKey(now),
      upcoming.key,
      upcoming.time ? upcoming.time.getTime() : 0,
      lang()
    ].join("|");

    if (force || key !== lastPaintKey) {
      lastPaintKey = key;
      paintSchedule(now, times, upcoming);
    }

    paintCountdown(now, upcoming);
  }

  // e.g. "Isha 5:53 PM", for the end of the welcome.
  function getNextPrayer() {
    const now = new Date();
    const upcoming = getUpcomingPrayer(now, buildPrayerTimes(now));
    return upcoming.time ? `${prayerLabel(upcoming.key)} ${formatTime(upcoming.time)}` : "";
  }

  function renderTodayPrayerList() {
    tickPrayer(true);

    if (!window.__prayerCountdownInterval) {
      window.__prayerCountdownInterval = setInterval(() => tickPrayer(false), 1000);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) tickPrayer(false);
      });
    }
  }

  function renderMonthTable() {
    const monthDate = getMonthDateFromOffset();
    const labelBtn = document.getElementById("month-label-btn");
    const body = document.getElementById("month-table-body");

    if (labelBtn) labelBtn.textContent = formatMonthLabel(monthDate);
    if (!body) return;

    body.innerHTML = "";

    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();

    for (let day = 1; day <= lastDay; day++) {
      const date = new Date(year, month, day);
      const times = buildPrayerTimes(date);

      const iqamahSummary = ["fajr", "dhuhr", "asr", "maghrib", "isha"]
        .map((key) => {
          const val = getSettings()?.iqamah?.[key];
          if (!val) return null;
          return `${prayerLabel(key)} ${val}`;
        })
        .filter(Boolean)
        .join(" • ");

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${formatDateLabel(date)}</td>
        <td>${formatTime(times.fajr)}</td>
        <td>${formatTime(times.sunrise)}</td>
        <td>${formatTime(times.dhuhr)}</td>
        <td>${formatTime(times.asr)}</td>
        <td>${formatTime(times.maghrib)}</td>
        <td>${formatTime(times.isha)}</td>
        <td>${iqamahSummary || "-"}</td>
      `;
      body.appendChild(tr);
    }
  }

  function exportMonthCSV() {
    const monthDate = getMonthDateFromOffset();
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();

    const headers =
      lang() === "en"
        ? ["Date", "Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha", "Iqamah"]
        : ["التاريخ", "الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء", "الإقامة"];

    const rows = [headers];

    for (let day = 1; day <= lastDay; day++) {
      const date = new Date(year, month, day);
      const times = buildPrayerTimes(date);

      const iqamahSummary = ["fajr", "dhuhr", "asr", "maghrib", "isha"]
        .map((key) => {
          const val = getSettings()?.iqamah?.[key];
          if (!val) return null;
          return `${prayerLabel(key)} ${val}`;
        })
        .filter(Boolean)
        .join(" | ");

      rows.push([
        formatDateLabel(date),
        formatTime(times.fajr),
        formatTime(times.sunrise),
        formatTime(times.dhuhr),
        formatTime(times.asr),
        formatTime(times.maghrib),
        formatTime(times.isha),
        iqamahSummary || "-"
      ]);
    }

    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const safeMonth = `${month + 1}`.padStart(2, "0");
    const filename =
      lang() === "en"
        ? `noor-prayer-month-${year}-${safeMonth}.csv`
        : `نور-الصلاة-الشهر-${year}-${safeMonth}.csv`;

    if (window.Utils?.downloadText) {
      window.Utils.downloadText(filename, csv, "text/csv;charset=utf-8");
    } else {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }
  }

  function updateConfig(patch) {
    window.PRAYER_CONFIG = deepMerge(getConfig(), patch || {});
    saveConfig();
    return window.PRAYER_CONFIG;
  }

  function setCalculationSettings(newSettings) {
    updateConfig({
      settings: newSettings || {}
    });
    renderTodayPrayerList();
    renderMonthTable();
  }

  function setLocation(lat, lng) {
    updateConfig({
      location: {
        lat: Number(lat),
        lng: Number(lng)
      }
    });
    renderTodayPrayerList();
    renderMonthTable();
  }

  function setMonthOffset(offset) {
    updateConfig({
      ui: {
        currentMonthOffset: Number(offset) || 0
      }
    });
    renderMonthTable();
  }

  window.Prayer = {
    METHODS,
    prayerNames,
    prayerLabel,
    getCalcMethodLabel,
    getNextPrayer,
    buildPrayerTimes,
    renderTodayPrayerList,
    renderMonthTable,
    exportMonthCSV,
    getConfig,
    saveConfig,
    updateConfig,
    setCalculationSettings,
    setLocation,
    setMonthOffset,
    hijriParts,
    isRamadanDate: isHijriRamadan
  };
})();
