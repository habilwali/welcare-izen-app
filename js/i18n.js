/*
 * English / Arabic for the in-room TV app.
 *
 * Choice is stored on the television (localStorage) so it survives page
 * changes. Arabic sets dir=rtl. CMS names (channels, categories) stay as
 * the server sent them.
 */
(function (global) {
  var STORAGE_KEY = 'welcare_lang';

  var STRINGS = {
    en: {
      welcome_guest: 'Welcome Guest',
      welcome_name: 'Welcome {name}',
      dear_guest: 'Dear Guest,',
      welcome_default: 'Welcome to Mediclinic Welcare Hospital and thank you for choosing us as your healthcare provider.\n\nWe look forward to taking care of you.\n\nIf you have any questions or concerns, please ask any member of our team.',
      press: 'Press',
      to_proceed: 'to proceed',
      home: 'Home',
      tv: 'TV',
      ird: 'IRD',
      map: 'Map',
      world_clock: 'World Clock',
      cast: 'Cast',
      language: 'Language',
      lang_other: 'العربية',
      cast_title: 'Cast to this TV',
      step1: 'Step 1',
      step1_text: "Connect your device to the Wi-Fi access point 'Mediclinic Guest'.",
      step2: 'Step 2',
      step2_text: 'Scan the QR code with your device.',
      step3: 'Step 3',
      step3_text: 'Open your apps (i.e. YouTube).',
      step4: 'Step 4',
      step4_text: 'Press the "Chromecast icon" to connect to the TV.',
      cast_note: '*Some cast-enabled apps and paid content may be restricted by Google to your home country and thus may not be accessible through our casting service. We apologise for any inconvenience caused.',
      room: 'Room {room}',
      casting_in_progress: 'Casting in progress. Stop casting on your phone to return to the TV menu.',
      cast_unavailable: 'Casting is unavailable right now.',
      scan_qr: 'Scan with your phone camera to start casting',
      open_cast: 'Open {url} on your phone, or enter code {code}',
      press_back: 'Press Back to return to the menu',
      loading: 'Loading...',
      back: 'Back',
      full_screen: 'Full Screen',
      select_category: 'Select Category',
      scroll_content: 'Scroll Content',
      zoom: 'Zoom In / Zoom Out',
      pages: 'Pages',
      select_channel: 'Select a channel to start watching',
      loading_facilities: 'Loading Facilities...',
      loading_pdf: 'Loading PDF…',
      city: 'CITY',
      time: 'TIME',
      temp: 'TEMP',
      weather_title: '3-Day Weather Forecast',
      no_channels: 'No channels available in this category',
      failed_categories: 'Failed to load categories. Please check your connection.',
      failed_channels: 'Failed to load channels for this category.',
      error_welcome: 'Error loading welcome message.',
      loading_stream: 'Loading stream...',
      buffering: 'Buffering...',
      starting_stream: 'Starting stream...',
      changing_channel: 'Changing channel...',
      navigate_channels: 'Use Up / Down to navigate channels',
      no_stream: 'No stream URL available for this channel',
      facilities: 'Facilities',
      no_facility_groups: 'No facility groups available.',
      failed_facilities: 'Unable to load facility groups. Please try again later.',
      failed_pdf: 'Failed to load PDF',
      zoom_level: 'Zoom: {n}%',
      unknown_city: 'Unknown City',
      weather_error: 'Error fetching weather data.',
      no_forecast: 'No forecast data available.',
      press_back_error: 'Error: {message} Press Back to return.',
      no_stream_found: 'No stream URL found. Returning to previous page.',
      failed_prepare: 'Failed to prepare stream.',
      stream_completed: 'Stream completed. Returning to channel list.',
      continent_middle_east: 'Middle East',
      continent_asia: 'Asia',
      continent_africa: 'Africa',
      continent_europe: 'Europe',
      continent_north_america: 'North America',
      continent_south_america: 'South America',
      continent_oceania: 'Oceania'
    },
    ar: {
      welcome_guest: 'أهلاً بك',
      welcome_name: 'أهلاً {name}',
      dear_guest: 'عزيزي الضيف،',
      welcome_default: 'مرحباً بكم في مستشفى ميديكلينك ويل كير، وشكراً لاختياركم لنا كمزود للرعاية الصحية.\n\nنتطلع إلى العناية بكم.\n\nإذا كانت لديكم أي أسئلة أو استفسارات، يرجى سؤال أي عضو في فريقنا.',
      press: 'اضغط',
      to_proceed: 'للمتابعة',
      home: 'الرئيسية',
      tv: 'التلفزيون',
      ird: 'IRD',
      map: 'الخريطة',
      world_clock: 'الساعة العالمية',
      cast: 'البث',
      language: 'اللغة',
      lang_other: 'English',
      cast_title: 'البث إلى هذا التلفاز',
      step1: 'الخطوة 1',
      step1_text: 'وصّل جهازك بشبكة الواي فاي «Mediclinic Guest».',
      step2: 'الخطوة 2',
      step2_text: 'امسح رمز الاستجابة السريعة بجهازك.',
      step3: 'الخطوة 3',
      step3_text: 'افتح تطبيقاتك (مثل يوتيوب).',
      step4: 'الخطوة 4',
      step4_text: 'اضغط على أيقونة Chromecast للاتصال بالتلفزيون.',
      cast_note: '*قد تكون بعض التطبيقات والمحتوى المدفوع مقيدة من قِبل Google حسب بلدك، وقد لا تتوفر عبر خدمة البث لدينا. نعتذر عن أي إزعاج.',
      room: 'الغرفة {room}',
      casting_in_progress: 'جارٍ البث. أوقف البث من هاتفك للعودة إلى قائمة التلفاز.',
      cast_unavailable: 'خدمة البث غير متاحة حالياً.',
      scan_qr: 'امسح بكاميرا هاتفك لبدء البث',
      open_cast: 'افتح {url} على هاتفك، أو أدخل الرمز {code}',
      press_back: 'اضغط رجوع للعودة إلى القائمة',
      loading: 'جارٍ التحميل...',
      back: 'رجوع',
      full_screen: 'ملء الشاشة',
      select_category: 'اختيار الفئة',
      scroll_content: 'تمرير المحتوى',
      zoom: 'تكبير / تصغير',
      pages: 'صفحات',
      select_channel: 'اختر قناة للمشاهدة',
      loading_facilities: 'جارٍ تحميل المرافق...',
      loading_pdf: 'جارٍ تحميل ملف PDF…',
      city: 'المدينة',
      time: 'الوقت',
      temp: 'الحرارة',
      weather_title: 'توقعات الطقس لثلاثة أيام',
      no_channels: 'لا توجد قنوات في هذه الفئة',
      failed_categories: 'تعذر تحميل الفئات. يرجى التحقق من الاتصال.',
      failed_channels: 'تعذر تحميل قنوات هذه الفئة.',
      error_welcome: 'تعذر تحميل رسالة الترحيب.',
      loading_stream: 'جارٍ تحميل البث...',
      buffering: 'جارٍ التخزين المؤقت...',
      starting_stream: 'جارٍ تشغيل البث...',
      changing_channel: 'جارٍ تغيير القناة...',
      navigate_channels: 'استخدم أعلى / أسفل للتنقل بين القنوات',
      no_stream: 'لا يوجد رابط بث لهذه القناة',
      facilities: 'المرافق',
      no_facility_groups: 'لا توجد مجموعات مرافق.',
      failed_facilities: 'تعذر تحميل مجموعات المرافق. يرجى المحاولة لاحقاً.',
      failed_pdf: 'تعذر تحميل ملف PDF',
      zoom_level: 'التكبير: {n}%',
      unknown_city: 'مدينة غير معروفة',
      weather_error: 'تعذر جلب بيانات الطقس.',
      no_forecast: 'لا توجد بيانات توقعات.',
      press_back_error: 'خطأ: {message} اضغط رجوع للعودة.',
      no_stream_found: 'لم يتم العثور على رابط البث. جارٍ الرجوع.',
      failed_prepare: 'تعذر تجهيز البث.',
      stream_completed: 'انتهى البث. جارٍ الرجوع إلى قائمة القنوات.',
      continent_middle_east: 'الشرق الأوسط',
      continent_asia: 'آسيا',
      continent_africa: 'أفريقيا',
      continent_europe: 'أوروبا',
      continent_north_america: 'أمريكا الشمالية',
      continent_south_america: 'أمريكا الجنوبية',
      continent_oceania: 'أوقيانوسيا'
    }
  };

  var DAYS = {
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
  };

  var MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  };

  var lastGuestName = null;

  function isRtl() {
    return getLang() === 'ar';
  }

  function navKey(key) {
    if (!isRtl()) return key;
    if (key === 'ArrowLeft') return 'ArrowRight';
    if (key === 'ArrowRight') return 'ArrowLeft';
    return key;
  }

  function getLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en';
    } catch (e) {
      return 'en';
    }
  }

  function t(key, vars) {
    var lang = getLang();
    var table = STRINGS[lang] || STRINGS.en;
    var str = table[key] || STRINGS.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        str = str.split('{' + k + '}').join(vars[k] == null ? '' : String(vars[k]));
      });
    }
    return str;
  }

  function applyDom() {
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-i18n');
      var attr = el.getAttribute('data-i18n-attr');
      if (attr) {
        el.setAttribute(attr, t(key));
      } else {
        el.textContent = t(key);
      }
    }
  }

  function applyDir() {
    var lang = getLang();
    var html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    if (document.body) {
      document.body.classList.toggle('lang-ar', lang === 'ar');
      document.body.classList.toggle('lang-en', lang === 'en');
    }
  }

  function refreshGuestInfo() {
    var el = document.getElementById('guestInfo');
    if (!el) return;
    el.textContent = lastGuestName ? t('welcome_name', { name: lastGuestName }) : t('welcome_guest');
  }

  function apply() {
    applyDir();
    applyDom();
    refreshGuestInfo();
    var langBtns = document.querySelectorAll('.lang-btn');
    for (var i = 0; i < langBtns.length; i++) {
      langBtns[i].classList.toggle('active', langBtns[i].getAttribute('data-lang') === getLang());
    }
    document.dispatchEvent(new CustomEvent('languagechange', { detail: { lang: getLang() } }));
  }

  function setLang(lang) {
    lang = lang === 'ar' ? 'ar' : 'en';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) { /* private mode / TV storage full */ }
    apply();
    return lang;
  }

  function toggle() {
    return setLang(getLang() === 'ar' ? 'en' : 'ar');
  }

  function setGuestInfo(name) {
    lastGuestName = name || null;
    refreshGuestInfo();
  }

  function formatDateTime(ms) {
    var lang = getLang();
    var dubaiDate = new Date(ms + (4 * 60 * 60 * 1000));
    var day = DAYS[lang][dubaiDate.getUTCDay()];
    var month = MONTHS[lang][dubaiDate.getUTCMonth()];
    var date = String(dubaiDate.getUTCDate()).padStart(2, '0');
    var year = dubaiDate.getUTCFullYear();
    var hours = dubaiDate.getUTCHours();
    var minutes = String(dubaiDate.getUTCMinutes()).padStart(2, '0');
    var ampm = hours >= 12 ? (lang === 'ar' ? 'م' : 'PM') : (lang === 'ar' ? 'ص' : 'AM');
    var hour12 = hours % 12 || 12;
    var sep = lang === 'ar' ? '، ' : ', ';
    return day + sep + date + ' ' + month + ' ' + year + ' | ' + String(hour12).padStart(2, '0') + ':' + minutes + ' ' + ampm;
  }

  function continentName(english) {
    var map = {
      'Middle East': 'continent_middle_east',
      'Asia': 'continent_asia',
      'Africa': 'continent_africa',
      'Europe': 'continent_europe',
      'North America': 'continent_north_america',
      'South America': 'continent_south_america',
      'Oceania': 'continent_oceania'
    };
    return map[english] ? t(map[english]) : english;
  }

  function pickWelcomeMessage(data) {
    if (!data) return t('welcome_default');
    if (getLang() === 'ar' && data.welcome_message_ar) return data.welcome_message_ar;
    return data.welcome_message || t('welcome_default');
  }

  function boot() {
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  global.I18n = {
    t: t,
    getLang: getLang,
    setLang: setLang,
    toggle: toggle,
    apply: apply,
    isRtl: isRtl,
    navKey: navKey,
    setGuestInfo: setGuestInfo,
    formatDateTime: formatDateTime,
    pickWelcomeMessage: pickWelcomeMessage,
    continentName: continentName
  };
})(window);
