(function () {
  const translations = {
    ar: {
      updateAvailable: "يتوفر إصدار جديد من التطبيق.",
      privacyPolicy: "سياسة الخصوصية",
      adPrivacy: "خيارات الإعلانات والخصوصية",
      backupInvalid: "ملف النسخة الاحتياطية غير صالح. لم يتم تغيير أي بيانات.",
      backupCopyFailed: "تعذر النسخ تلقائيًا. انسخ النص من المربع يدويًا.",
      gpsLocation: "موقعي (GPS)",
      notificationsBlocked: "الإشعارات محظورة من المتصفح",
      notificationsNeedsPermission: "الإشعارات تحتاج إذنًا",
      notificationsUnsupported: "الإشعارات غير مدعومة",
      testAlert: "اختبار التنبيه والصوت",
      alertsNote: "عند تفعيل تنبيهات الصلاة تصلك إشعارات في وقت كل صلاة حتى لو كان التطبيق مغلقًا، عبر خادم صغير يرسل الإشعار فقط (لا يعرف موقعك). صوت الأذان الكامل يعمل أثناء فتح التطبيق فقط، أما مع إغلاقه فيصدر الهاتف صوت الإشعار الافتراضي. عند اختيار التذكير قبل الصلاة يصلك التنبيه قبل الموعد.",
      testPush: "اختبار الإشعار بعد دقيقة (مع إغلاق التطبيق)",
      pushOn: "إشعارات الإغلاق مفعّلة: ستصلك إشعارات الصلاة حتى والتطبيق مغلق.",
      pushOff: "فعّل «تفعيل تنبيهات الصلاة» لتصلك الإشعارات والتطبيق مغلق.",
      pushUnavailable: "إشعارات الإغلاق غير متاحة على هذا الجهاز أو لم يُضبط خادم الإشعارات.",
      pushNeedsPermission: "اضغط «طلب إذن الإشعارات» ثم اسمح بالإشعارات.",
      pushBlocked: "الإشعارات محظورة من إعدادات المتصفح. اسمح بها من إعدادات الموقع.",
      pushError: "تعذّر الاتصال بخادم الإشعارات. ستتم إعادة المحاولة تلقائيًا.",
      pushTestSent: "تم الجدولة. أغلق التطبيق الآن؛ سيصلك إشعار خلال دقيقة إلى دقيقتين.",
      pushTestDisabled: "فعّل «تفعيل تنبيهات الصلاة» أولًا.",
      pushTestRate: "انتظر قليلًا ثم أعد المحاولة.",
      pushTestFail: "تعذّر إرسال الاختبار. تحقق من الاتصال وأعد المحاولة.",
      nativePermBtn: "السماح بالإشعارات والتنبيه في الخلفية",
      nativePermGranted: "إعدادات الإشعارات",
      notificationsLimited: "راجع إشعارات الهاتف",
      alertsPartlyOff: "⚠️ قد لا يصلك الأذان. راجع هذه الخيارات لتطبيق NoorPrayer في إعدادات الهاتف:",
      alertsPartlyOffFix: "اضغط «إعدادات الإشعارات» أعلاه لتصحيحها.",
      alertPart_banners: "الشعارات (متوقفة)",
      alertPart_sounds: "الأصوات (متوقفة)",
      alertPart_lockScreen: "شاشة القفل (متوقفة)",
      alertPart_summary: "الملخص المجدول (يؤخر التنبيهات)",
      nativePermDenied: "تفعيل الإشعارات من إعدادات الهاتف",
      nativeOn: "تطبيق أندرويد: سيُرفع الأذان كاملًا في وقت كل صلاة حتى مع إغلاق التطبيق أو قفل الهاتف. مستوى الصوت يتبع صوت المنبّه.",
      nativeOff: "فعّل «تفعيل تنبيهات الصلاة» أو «تفعيل صوت الأذان» ليعمل الأذان في الخلفية.",
      nativeNeedsNotif: "اضغط الزر أعلاه واسمح بالإشعارات حتى يعمل الأذان والتنبيه.",
      nativeNeedsBattery: "اضغط الزر أعلاه واختر «السماح» (بدون قيود البطارية) حتى لا يوقف الهاتف الأذان.",
      appName: "نور الصلاة",
      appTitle: "نور الصلاة | مواقيت الصلاة",
      ramadan: "رمضان",
      tagline: "مواقيت الصلاة",
      nextPrayer: "الصلاة القادمة",
      prayerAndQibla: "الصلاة والقبلة",
      month: "الشهر",
      salah: "صلواتي اليوم",
      history: "الأيام السابقة",
      azkar: "الأذكار",
      tasbih: "التسبيح",
      quran: "القرآن",
      zakat: "الزكاة",

      todayTimes: "مواقيت اليوم",
      todayTimesSub: "يتم الحساب محليًا حسب الموقع والمنطقة الزمنية للجهاز وطريقة الحساب المختارة.",
      monthlyTable: "الجدول الشهري",
      monthlyTableSub: "مواقيت الشهر الحالي حسب موقعك وطريقة الحساب المختارة.",
      dailySalah: "متابعة الصلوات اليومية",
      dailySalahSub: "حدّد كل صلاة أديتها اليوم. تتم إعادة التعيين مع بداية يوم جديد.",
      historyTitle: "سجل الصلوات السابق",
      historySub: "ملخص الأيام التي حفظتها يدويًا في السجل.",
      qiblaTitle: "اتجاه القبلة",
      qiblaSub: "لف الجهاز حتى تتوافق علامة الكعبة مع السهم العلوي.",
      quranTitle: "تقدم ختم القرآن",
      quranSub: "اضغط على رقم الجزء لتحديده مكتملًا أو غير مكتمل.",
      zakatTitle: "حاسبة زكاة المال",
      zakatSub: "هذه مجرد حاسبة تقديرية بسيطة. راجع عالمًا موثوقًا للحالات المعقدة.",
      azkarMorning: "أذكار الصباح",
      azkarEvening: "أذكار المساء",
      azkarSleep: "أذكار النوم",
      azkarNote: "يتم تصفير التقدم يوميًا. يُرجى مراجعة النصوص والعدّ من نسخة موثوقة من حصن المسلم.",

      saveDay: "حفظ اليوم في السجل",
      resetToday: "إعادة تعيين سجل صلوات اليوم",
      clearHistory: "مسح السجل",
      resetAzkar: "إعادة تعيين تقدم الأذكار لليوم",
      tapToCount: "اضغط للعد",
      resetCounter: "إعادة تعيين العداد",
      newKhatm: "بدء ختمة جديدة",
      exportCsv: "تصدير CSV",
      installApp: "تثبيت التطبيق",
      close: "إغلاق",
      requestCompass: "تفعيل مستشعر البوصلة",
      requestNotifications: "طلب إذن الإشعارات",
      exportBackup: "تصدير نسخة",
      copyJson: "نسخ JSON",
      importBackup: "استيراد النسخة",

      settings: "إعدادات التطبيق",
      language: "اللغة",
      locationSource: "مصدر الموقع",
      lookupCity: "جلب اسم المدينة من الإحداثيات",
      calcMethod: "طريقة الحساب",
      asrMethod: "حساب العصر",
      highLatitudeRule: "قاعدة خطوط العرض العالية",
      midnightMode: "طريقة منتصف الليل",
      customCalcValues: "القيم المخصصة لطريقة الحساب",
      customFajr: "فجر مخصص",
      customMaghrib: "مغرب مخصص",
      customIsha: "عشاء مخصص",
      customMidnight: "منتصف ليل مخصص",
      theme: "المظهر",
      ramadanMode: "تفعيل وضع رمضان",
      manualOffsets: "الإزاحات اليدوية للمواقيت",
      iqamahTimes: "أوقات الإقامة",
      prayerAlerts: "تنبيهات الصلاة",
      enableNotifications: "تفعيل تنبيهات الصلاة",
      enableAdhanAudio: "تفعيل صوت الأذان",
      adhanVoice: "صوت الأذان",
      remindBefore: "ذكّرني قبل الصلاة",
      backupRestore: "النسخ الاحتياطي والاستعادة",
      backupData: "بيانات النسخة الاحتياطية",

      installReady: "جاهز كتطبيق ويب",
      installAvailable: "التثبيت متاح",
      notificationsOff: "الإشعارات متوقفة",
      notificationsOn: "الإشعارات مفعلة",
      adhanAudioOff: "صوت الأذان متوقف",
      adhanAudioOn: "صوت الأذان مفعّل",
      normalMode: "الوضع العادي",
      ramadanModeBadge: "وضع رمضان",

      footerNote: "يعمل نور الصلاة بشكل أفضل عبر HTTPS. قد لا تعمل بعض الإشعارات وأذونات البوصلة وخيارات التثبيت بالكامل داخل بعض المعاينات.",
      pwaInstallText: "يمكنك تثبيت التطبيق على جهازك.",
      offlineText: "أنت غير متصل الآن. سيستمر التطبيق بالعمل بقدر الإمكان دون إنترنت.",

      statsSavedDays: "أيام محفوظة",
      statsPerfectDays: "أيام كاملة",
      statsAverage: "متوسط الإنجاز",

      zakatNisab: "النصاب",
      zakatWealth: "المال الخاضع للزكاة",
      zakatDue: "الزكاة الواجبة (2.5%)",
      zakatBasis: "أساس النصاب",
      zakatBasisGold: "الذهب: 85 غرام",
      zakatBasisSilver: "الفضة: 595 غرام",
      zakatGoldPrice: "سعر غرام الذهب عيار 24",
      zakatSilverPrice: "سعر غرام الفضة",
      zakatCash: "النقد",
      zakatGoldAssets: "قيمة الذهب والفضة",
      zakatStocks: "الاستثمارات والأسهم",
      zakatDebt: "الديون المستحقة",
      zakatHawl: "مرّ حول قمري كامل على هذا المال",

      target: "الهدف",
      completed: "مكتمل",
      count: "عدّ",
      done: "مكتمل",

      prayerReminderFajr: "تنبيه الفجر",
      prayerReminderDhuhr: "تنبيه الظهر",
      prayerReminderAsr: "تنبيه العصر",
      prayerReminderMaghrib: "تنبيه المغرب",
      prayerReminderIsha: "تنبيه العشاء",

      customLocation: "موقع مخصص",
      unknownLocation: "موقع غير محدد",
      locating: "جارٍ تحديد الموقع...",
      searchCityLabel: "ابحث عن مدينة أو منطقة",
      searchButton: "بحث",
      favorites: "المفضلة",
      recents: "عمليات البحث الأخيرة",
      searching: "جارٍ البحث...",
      chooseResult: "اختر نتيجة:",
      noResults: "لا توجد نتائج.",
      searchFailed: "حدث خطأ أثناء البحث.",

      atPrayerTime: "وقت الصلاة",
      minutesBefore5: "قبل 5 دقائق",
      minutesBefore10: "قبل 10 دقائق",
      minutesBefore15: "قبل 15 دقيقة",

      automaticGps: "تلقائي (GPS)",
      presetCity: "اختر مدينة",
      customCoordinates: "إحداثيات مخصصة",
      searchForCity: "البحث عن مدينة",

      standard: "قياسي",
      hanafi: "حنفي",
      nightMiddle: "منتصف الليل",
      angleBased: "حسب الزاوية",
      oneSeventh: "سبع الليل",
      useMethodDefault: "استخدام الافتراضي للطريقة",
      standardMidnight: "قياسي",
      jafari: "جعفري",

      monthDay: "اليوم",
      fajr: "الفجر",
      dhuhr: "الظهر",
      asr: "العصر",
      maghrib: "المغرب",
      isha: "العشاء",
      sunrise: "الشروق",
      midnight: "منتصف الليل",
      iqamah: "الإقامة",

      update: "تحديث",
      confirm: "تأكيد",
      areYouSure: "هل أنت متأكد؟",
      cancel: "إلغاء",

      noscript: "JavaScript مطلوب لكي يعمل NoorPrayer في حساب المواقيت وإدارة الإعدادات والعمل دون اتصال.",
      backupCopied: "تم نسخ النسخة الاحتياطية.",
      backupImported: "تم استيراد النسخة الاحتياطية.",
      permissionStatus: "حالة إذن الإشعارات",

      latPlaceholder: "خط العرض",
      lngPlaceholder: "خط الطول",
      citySearchPlaceholder: "مثال: الرياض، جدة، الخبر",

      customFajrPlaceholder: "مثال: 18",
      customMaghribPlaceholder: "مثال: sunset أو 4",
      customIshaPlaceholder: "مثال: 17 أو 90 min"
    },

    en: {
      updateAvailable: "A new version of the app is available.",
      privacyPolicy: "Privacy policy",
      adPrivacy: "Ad privacy choices",
      backupInvalid: "Invalid backup file. Nothing was changed.",
      backupCopyFailed: "Could not copy automatically. Copy the text from the box manually.",
      gpsLocation: "My location (GPS)",
      notificationsBlocked: "Notifications are blocked by the browser",
      notificationsNeedsPermission: "Notifications need permission",
      notificationsUnsupported: "Notifications are not supported",
      testAlert: "Test alert and sound",
      alertsNote: "When prayer alerts are on, you get a notification at each prayer time even if the app is closed, sent by a small server that only delivers the notification (it never learns your location). The full adhan audio plays only while the app is open; when it is closed your phone plays its default notification sound. If you choose a reminder before the prayer, the notification arrives early.",
      testPush: "Test notification in 1 minute (close the app)",
      pushOn: "Closed-app notifications are on: prayer alerts will arrive even when the app is closed.",
      pushOff: "Turn on \"Enable prayer notifications\" to get alerts while the app is closed.",
      pushUnavailable: "Closed-app notifications are not available on this device, or the notification server is not set up.",
      pushNeedsPermission: "Tap \"Request notification permission\" and allow notifications.",
      pushBlocked: "Notifications are blocked in the browser. Allow them in the site settings.",
      pushError: "Could not reach the notification server. It will retry automatically.",
      pushTestSent: "Scheduled. Close the app now; a notification will arrive in one to two minutes.",
      pushTestDisabled: "Turn on \"Enable prayer notifications\" first.",
      pushTestRate: "Wait a moment and try again.",
      pushTestFail: "Could not send the test. Check your connection and try again.",
      nativePermBtn: "Allow notifications & background alerts",
      nativePermGranted: "Notification settings",
      notificationsLimited: "Check phone notifications",
      alertsPartlyOff: "⚠️ The adhan may not reach you. Check these for NoorPrayer in your phone's settings:",
      alertsPartlyOffFix: "Tap Notification settings above to fix it.",
      alertPart_banners: "Banners (off)",
      alertPart_sounds: "Sounds (off)",
      alertPart_lockScreen: "Lock Screen (off)",
      alertPart_summary: "Scheduled Summary (delays alerts)",
      nativePermDenied: "Turn on notifications in phone Settings",
      nativeOn: "Android app: the full adhan plays at every prayer time, even when the app is closed or the phone is locked. Volume follows the alarm volume.",
      nativeOff: "Turn on \"Enable prayer notifications\" or \"Enable adhan audio\" so the adhan works in the background.",
      nativeNeedsNotif: "Tap the button above and allow notifications so the adhan and alerts can work.",
      nativeNeedsBattery: "Tap the button above and choose \"Allow\" (no battery restriction) so the phone does not stop the adhan.",
      appName: "NoorPrayer",
      appTitle: "NoorPrayer | Prayer Times",
      ramadan: "Ramadan",
      tagline: "Prayer Times",
      nextPrayer: "Next Prayer",
      prayerAndQibla: "Prayer and Qibla",
      month: "Month",
      salah: "Today's Prayers",
      history: "Past Days",
      azkar: "Azkar",
      tasbih: "Praise",
      quran: "Quran",
      zakat: "Zakat",

      todayTimes: "Today's times",
      todayTimesSub: "The calculation is done locally based on the device's location, time zone, and the chosen calculation method.",
      monthlyTable: "Monthly table",
      monthlyTableSub: "Prayer times for the current month based on your location and selected calculation method.",
      dailySalah: "Daily prayer tracking",
      dailySalahSub: "Mark each prayer you completed today. It resets at the start of a new day.",
      historyTitle: "Previous prayer history",
      historySub: "Summary of days you manually saved in the history.",
      qiblaTitle: "Qibla direction",
      qiblaSub: "Rotate the device until the Kaaba marker aligns with the top indicator.",
      quranTitle: "Quran completion progress",
      quranSub: "Tap a Juz number to toggle it as completed or not completed.",
      zakatTitle: "Zakat calculator",
      zakatSub: "This is a simple estimate only. Consult a trusted scholar for complex cases.",
      azkarMorning: "Morning azkar",
      azkarEvening: "Evening azkar",
      azkarSleep: "Sleep azkar",
      azkarNote: "Progress resets daily. Please review the wording and counts from a trusted Hisn al-Muslim source.",

      saveDay: "Save day to history",
      resetToday: "Reset today's prayer log",
      clearHistory: "Clear history",
      resetAzkar: "Reset today's azkar progress",
      tapToCount: "Tap to count",
      resetCounter: "Reset counter",
      newKhatm: "Start a new completion",
      exportCsv: "Export CSV",
      installApp: "Install app",
      close: "Close",
      requestCompass: "Enable compass sensor",
      requestNotifications: "Request notification permission",
      exportBackup: "Export backup",
      copyJson: "Copy JSON",
      importBackup: "Import backup",

      settings: "App settings",
      language: "Language",
      locationSource: "Location source",
      lookupCity: "Fetch city name from coordinates",
      calcMethod: "Calculation method",
      asrMethod: "Asr method",
      highLatitudeRule: "High-latitude rule",
      midnightMode: "Midnight mode",
      customCalcValues: "Custom calculation values",
      customFajr: "Custom Fajr",
      customMaghrib: "Custom Maghrib",
      customIsha: "Custom Isha",
      customMidnight: "Custom midnight",
      theme: "Theme",
      ramadanMode: "Enable Ramadan mode",
      manualOffsets: "Manual prayer offsets",
      iqamahTimes: "Iqamah times",
      prayerAlerts: "Prayer alerts",
      enableNotifications: "Enable prayer notifications",
      enableAdhanAudio: "Enable adhan audio",
      adhanVoice: "Adhan voice",
      remindBefore: "Remind me before prayer",
      backupRestore: "Backup and restore",
      backupData: "Backup data",

      installReady: "Ready as web app",
      installAvailable: "Installation is available",
      notificationsOff: "Notifications are turned off",
      notificationsOn: "Notifications are on",
      adhanAudioOff: "Adhan audio is off",
      adhanAudioOn: "Adhan audio is on",
      normalMode: "Normal mode",
      ramadanModeBadge: "Ramadan mode",

      footerNote: "NoorPrayer works best over HTTPS. Some notifications, compass permissions, and install options may not fully work in some previews.",
      pwaInstallText: "You can install the application on your device.",
      offlineText: "You are offline now. The app will keep working as much as possible.",

      statsSavedDays: "Saved days",
      statsPerfectDays: "Perfect days",
      statsAverage: "Average completion",

      zakatNisab: "Nisab",
      zakatWealth: "Zakatable wealth",
      zakatDue: "Zakat due (2.5%)",
      zakatBasis: "Nisab basis",
      zakatBasisGold: "Gold: 85 g",
      zakatBasisSilver: "Silver: 595 g",
      zakatGoldPrice: "24k gold price per gram",
      zakatSilverPrice: "Silver price per gram",
      zakatCash: "Cash",
      zakatGoldAssets: "Gold and silver value",
      zakatStocks: "Investments and stocks",
      zakatDebt: "Due debts",
      zakatHawl: "A full lunar year has passed over this wealth",

      target: "Target",
      completed: "Completed",
      count: "Count",
      done: "Done",

      prayerReminderFajr: "Fajr reminder",
      prayerReminderDhuhr: "Dhuhr reminder",
      prayerReminderAsr: "Asr reminder",
      prayerReminderMaghrib: "Maghrib reminder",
      prayerReminderIsha: "Isha reminder",

      customLocation: "Custom location",
      unknownLocation: "Unknown location",
      locating: "Detecting location...",
      searchCityLabel: "Search for a city or area",
      searchButton: "Search",
      favorites: "Favorites",
      recents: "Recent searches",
      searching: "Searching...",
      chooseResult: "Choose a result:",
      noResults: "No results.",
      searchFailed: "Search failed.",

      atPrayerTime: "At prayer time",
      minutesBefore5: "5 minutes before",
      minutesBefore10: "10 minutes before",
      minutesBefore15: "15 minutes before",

      automaticGps: "Automatic (GPS)",
      presetCity: "Choose a city",
      customCoordinates: "Custom coordinates",
      searchForCity: "Search for a city",

      standard: "Standard",
      hanafi: "Hanafi",
      nightMiddle: "Night Middle",
      angleBased: "Angle Based",
      oneSeventh: "One Seventh",
      useMethodDefault: "Use method default",
      standardMidnight: "Standard",
      jafari: "Jafari",

      monthDay: "Day",
      fajr: "Fajr",
      dhuhr: "Dhuhr",
      asr: "Asr",
      maghrib: "Maghrib",
      isha: "Isha",
      sunrise: "Sunrise",
      midnight: "Midnight",
      iqamah: "Iqamah",

      update: "Update",
      confirm: "Confirm",
      areYouSure: "Are you sure?",
      cancel: "Cancel",

      noscript: "JavaScript is required for NoorPrayer to calculate prayer times, manage settings, and run offline.",
      backupCopied: "Backup copied.",
      backupImported: "Backup imported.",
      permissionStatus: "Notification permission",

      latPlaceholder: "Latitude",
      lngPlaceholder: "Longitude",
      citySearchPlaceholder: "e.g. Riyadh, Jeddah, Khobar",

      customFajrPlaceholder: "e.g. 18",
      customMaghribPlaceholder: "e.g. sunset or 4",
      customIshaPlaceholder: "e.g. 17 or 90 min"
    }
  };

  function getLang() {
    return window.APP_STATE?.settings?.lang === "en" ? "en" : "ar";
  }

  function t(key) {
    const lang = getLang();
    return translations[lang]?.[key] || key;
  }

  function setTextIf(id, key) {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key);
  }

  function applyLanguage() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.body.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("appTitle");

    setTextIf("app-title", "appName");
    setTextIf("app-tagline", "tagline");
    setTextIf("next-prayer-label", "nextPrayer");
    setTextIf("footer-note", "footerNote");
    setTextIf("close-settings-btn", "close");
    setTextIf("install-app-btn", "installApp");
    setTextIf("ios-permission-btn", "requestCompass");
    setTextIf("notif-permission-btn", "requestNotifications");
    setTextIf("test-alert-btn", "testAlert");
    setTextIf("privacy-link", "privacyPolicy");
    setTextIf("privacy-options-btn", "adPrivacy");
    setTextIf("alerts-note", "alertsNote");
    setTextIf("test-push-btn", "testPush");
    setTextIf("export-backup-btn", "exportBackup");
    setTextIf("copy-backup-btn", "copyJson");
    setTextIf("import-backup-btn", "importBackup");
    setTextIf("save-salah-day-btn", "saveDay");
    setTextIf("reset-salah-btn", "resetToday");
    setTextIf("clear-history-btn", "clearHistory");
    setTextIf("reset-azkar-btn", "resetAzkar");
    setTextIf("tasbih-increment-btn", "tapToCount");
    setTextIf("tasbih-reset-btn", "resetCounter");
    setTextIf("reset-khatm-btn", "newKhatm");
    setTextIf("export-csv-btn", "exportCsv");

    setTextIf("history-days-label", "statsSavedDays");
    setTextIf("history-perfect-label", "statsPerfectDays");
    setTextIf("history-total-label", "statsAverage");

    setTextIf("zakat-total-label", "zakatWealth");
    setTextIf("zakat-due-label", "zakatDue");

    setTextIf("zakat-basis-label", "zakatBasis");
    setTextIf("zakat-basis-gold", "zakatBasisGold");
    setTextIf("zakat-basis-silver", "zakatBasisSilver");
    setTextIf("zakat-gold-price-label", "zakatGoldPrice");
    setTextIf("zakat-silver-price-label", "zakatSilverPrice");
    setTextIf("zakat-cash-label", "zakatCash");
    setTextIf("zakat-gold-label", "zakatGoldAssets");
    setTextIf("zakat-stocks-label", "zakatStocks");
    setTextIf("zakat-debt-label", "zakatDebt");
    setTextIf("zakat-hawl-label", "zakatHawl");

    setTextIf("month-th-day", "monthDay");
    setTextIf("month-th-fajr", "fajr");
    setTextIf("month-th-sunrise", "sunrise");
    setTextIf("month-th-dhuhr", "dhuhr");
    setTextIf("month-th-asr", "asr");
    setTextIf("month-th-maghrib", "maghrib");
    setTextIf("month-th-isha", "isha");
    setTextIf("month-th-iqamah", "iqamah");

    setTextIf("apply-update-btn", "update");
    setTextIf("dismiss-update-btn", "close");
    setTextIf("confirm-title", "confirm");
    setTextIf("confirm-message", "areYouSure");
    setTextIf("confirm-cancel-btn", "cancel");
    setTextIf("confirm-ok-btn", "confirm");
    setTextIf("noscript-text", "noscript");

    const langBadge = document.getElementById("lang-badge");
    if (langBadge) langBadge.textContent = lang.toUpperCase();

    const locationLabel = document.getElementById("location-label");
    if (locationLabel && !locationLabel.dataset.locked && !locationLabel.textContent.trim()) {
      locationLabel.textContent = t("locating");
    }

    const mainTabs = document.querySelectorAll("#main-nav-tabs .tab-btn");
    const mainTabKeys = {
      prayer: "prayerAndQibla",
      month: "month",
      salah: "salah",
      history: "history",
      azkar: "azkar",
      tasbih: "tasbih",
      quran: "quran",
      zakat: "zakat",
      ramadan: "ramadan"
    };
    mainTabs.forEach((btn) => {
      const key = mainTabKeys[btn.dataset.tab];
      if (!key) return;
      const label = btn.querySelector(".tab-label") || btn;
      label.textContent = t(key);
    });

    const azkarTabs = document.querySelectorAll("#azkar-sub-tabs .tab-btn");
    const azkarMap = ["azkarMorning", "azkarEvening", "azkarSleep"];
    azkarTabs.forEach((btn, index) => {
      if (azkarMap[index]) btn.textContent = t(azkarMap[index]);
    });

    // Static cards only: the Quran tab draws its own titles (assets/js/quran.js) and translates them itself.
    const outsideQuran = (node) => !node.closest("#quran-app, #quran-reader");
    const sectionTitles = Array.from(document.querySelectorAll(".section-title")).filter(outsideQuran);
    if (sectionTitles[0]) sectionTitles[0].textContent = t("todayTimes");
    if (sectionTitles[1]) sectionTitles[1].textContent = t("qiblaTitle");
    if (sectionTitles[2]) sectionTitles[2].textContent = t("monthlyTable");
    if (sectionTitles[3]) sectionTitles[3].textContent = t("dailySalah");
    if (sectionTitles[4]) sectionTitles[4].textContent = t("historyTitle");
    if (sectionTitles[5]) sectionTitles[5].textContent = t("zakatTitle");

    const subtitles = Array.from(document.querySelectorAll(".section-subtitle")).filter(outsideQuran);
    if (subtitles[0]) subtitles[0].textContent = t("todayTimesSub");
    if (subtitles[1]) subtitles[1].textContent = t("qiblaSub");
    if (subtitles[2]) subtitles[2].textContent = t("monthlyTableSub");
    if (subtitles[3]) subtitles[3].textContent = t("dailySalahSub");
    if (subtitles[4]) subtitles[4].textContent = t("historySub");
    if (subtitles[5]) subtitles[5].textContent = t("zakatSub");

    const azkarNote = document.querySelector(".azkar-note");
    if (azkarNote) azkarNote.textContent = t("azkarNote");

    const latInput = document.getElementById("loc-lat");
    const lngInput = document.getElementById("loc-lng");
    const citySearchInput = document.getElementById("city-search-input");
    const customFajrInput = document.getElementById("custom-fajr");
    const customMaghribInput = document.getElementById("custom-maghrib");
    const customIshaInput = document.getElementById("custom-isha");

    if (latInput) latInput.placeholder = t("latPlaceholder");
    if (lngInput) lngInput.placeholder = t("lngPlaceholder");
    if (citySearchInput) citySearchInput.placeholder = t("citySearchPlaceholder");
    if (customFajrInput) customFajrInput.placeholder = t("customFajrPlaceholder");
    if (customMaghribInput) customMaghribInput.placeholder = t("customMaghribPlaceholder");
    if (customIshaInput) customIshaInput.placeholder = t("customIshaPlaceholder");

    updateSettingsLabels();
  }

  function updateSettingsLabels() {
    const modal = document.getElementById("settings-modal");
    if (!modal) return;

    const heading = modal.querySelector("h3");
    if (heading) heading.textContent = t("settings");

    const labels = modal.querySelectorAll("label");

    const map = {
      "lang-select": "language",
      "loc-mode": "locationSource",
      "lookup-city": "lookupCity",
      "calc-method": "calcMethod",
      "asr-method": "asrMethod",
      "high-latitude-rule": "highLatitudeRule",
      "midnight-mode": "midnightMode",
      "custom-fajr": "customFajr",
      "custom-maghrib": "customMaghrib",
      "custom-isha": "customIsha",
      "custom-midnight": "customMidnight",
      "theme-select": "theme",
      "ramadan-mode": "ramadanMode",
      "adhan-audio-select": "adhanVoice",
      "reminder-offset": "remindBefore",
      "backup-textarea": "backupData",
      "notif-enabled": "enableNotifications",
      "audio-enabled": "enableAdhanAudio",
      "notify-fajr": "prayerReminderFajr",
      "notify-dhuhr": "prayerReminderDhuhr",
      "notify-asr": "prayerReminderAsr",
      "notify-maghrib": "prayerReminderMaghrib",
      "notify-isha": "prayerReminderIsha"
    };

    labels.forEach((label) => {
      const forId = label.getAttribute("for");
      if (forId && map[forId]) {
        label.textContent = t(map[forId]);
      }
    });

    const h4s = modal.querySelectorAll("h4");
    if (h4s[0]) h4s[0].textContent = t("calcMethod");
    if (h4s[1]) h4s[1].textContent = t("customCalcValues");
    if (h4s[2]) h4s[2].textContent = t("manualOffsets");
    if (h4s[3]) h4s[3].textContent = t("iqamahTimes");
    if (h4s[4]) h4s[4].textContent = t("prayerAlerts");
    if (h4s[5]) h4s[5].textContent = t("backupRestore");

    const locMode = document.getElementById("loc-mode");
    if (locMode && locMode.options.length >= 4) {
      locMode.options[0].textContent = t("automaticGps");
      locMode.options[1].textContent = t("presetCity");
      locMode.options[2].textContent = t("customCoordinates");
      locMode.options[3].textContent = t("searchForCity");
    }

    const asrMethod = document.getElementById("asr-method");
    if (asrMethod && asrMethod.options.length >= 2) {
      asrMethod.options[0].textContent = t("standard");
      asrMethod.options[1].textContent = t("hanafi");
    }

    const highLatitudeRule = document.getElementById("high-latitude-rule");
    if (highLatitudeRule && highLatitudeRule.options.length >= 3) {
      highLatitudeRule.options[0].textContent = t("nightMiddle");
      highLatitudeRule.options[1].textContent = t("angleBased");
      highLatitudeRule.options[2].textContent = t("oneSeventh");
    }

    const midnightMode = document.getElementById("midnight-mode");
    if (midnightMode && midnightMode.options.length >= 3) {
      midnightMode.options[0].textContent = t("useMethodDefault");
      midnightMode.options[1].textContent = t("standardMidnight");
      midnightMode.options[2].textContent = t("jafari");
    }

    const customMidnight = document.getElementById("custom-midnight");
    if (customMidnight && customMidnight.options.length >= 3) {
      customMidnight.options[0].textContent = t("useMethodDefault");
      customMidnight.options[1].textContent = t("standardMidnight");
      customMidnight.options[2].textContent = t("jafari");
    }

    const reminderOffset = document.getElementById("reminder-offset");
    if (reminderOffset && reminderOffset.options.length >= 4) {
      reminderOffset.options[0].textContent = t("atPrayerTime");
      reminderOffset.options[1].textContent = t("minutesBefore5");
      reminderOffset.options[2].textContent = t("minutesBefore10");
      reminderOffset.options[3].textContent = t("minutesBefore15");
    }

    const citySearchLabel = modal.querySelector('label[for="city-search-input"]');
    if (citySearchLabel) citySearchLabel.textContent = t("searchCityLabel");

    const citySearchBtn = document.getElementById("city-search-btn");
    if (citySearchBtn) citySearchBtn.textContent = t("searchButton");

    const smallNotes = modal.querySelectorAll(".small-note");
    if (smallNotes[0]) smallNotes[0].textContent = t("favorites");
    if (smallNotes[1]) smallNotes[1].textContent = t("recents");
  }

  window.I18N = {
    t,
    applyLanguage,
    getLang
  };
})();
