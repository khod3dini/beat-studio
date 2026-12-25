// Bilingual EN / FA dictionary with RTL direction toggle.

const DICT = {
  en: {
    brand: 'Beat Studio',
    tagline: 'Audio-reactive visuals for your beats.',
    heroTitle: 'Turn every beat into a visual.',
    heroSubtitle:
      'Browser-based audio-reactive studio with a Premiere-style multi-track timeline, MIDI extraction, Auto Edit footage, cloud sync, and crisp H.264/AAC MP4 export.',
    startFree: 'Start editing free',
    signIn: 'Sign in',
    signUp: 'Create account',
    signOut: 'Sign out',
    openStudio: 'Open studio',
    guestBadge: 'Guest mode (local)',
    recentProjects: 'Recent projects',
    newProject: 'New project',
    templates: 'Templates',
    communityTemplates: 'Community gallery',
    builtIn: 'Built-in',
    myTemplates: 'My templates',
    importTemplate: 'Import template',
    account: 'Account',
    feedback: 'Feedback',
    privacy: 'Privacy',
    terms: 'Terms',
    langSwitch: 'فارسی',
    syncLocal: 'Saved locally',
    syncing: 'Syncing…',
    synced: 'Synced',
    syncOffline: 'Offline — saved locally',
    syncError: 'Sync error — retry',
    share: 'Share',
    shareTitle: 'Share project',
    shareEnable: 'Enable public read-only link',
    shareCopy: 'Copy link',
    shareCopied: 'Link copied',
    shareOpenCopy: 'Open a copy in my Studio',
    shareLoading: 'Loading shared project…',
    shareNotFound: 'This shared project was not found or is no longer public.',
    shareBy: 'Created by',
    featTimeline: 'Premiere-style timeline',
    featTimelineDesc: 'Multi-track editing with razor, ripple delete/edit, snapping, markers, slip, and undo/redo.',
    featMidi: 'MIDI & audio extraction',
    featMidiDesc: 'Import .mid files or extract drums, melody, and bass straight from your song or stems.',
    featExport: 'Fast-start MP4 export',
    featExportDesc: 'Frame-by-frame WebCodecs H.264 + AAC export with real-time MediaRecorder fallback.',
    featCloud: 'Guest-first + cloud sync',
    featCloudDesc: 'Work offline immediately in IndexedDB, then sign in anytime to sync across devices.',
    featAutoEdit: 'Beat-synced Auto Edit',
    featAutoEditDesc: 'Pulls stock footage securely through our server proxy and cuts right on your beat.',
    featShare: 'Public links & gallery',
    featShareDesc: 'Share read-only previews and remix community templates with one click.',
    authTitleIn: 'Sign in to Beat Studio',
    authTitleUp: 'Create your account',
    authTitleReset: 'Reset your password',
    email: 'Email',
    password: 'Password',
    displayName: 'Display name',
    forgotPassword: 'Forgot password?',
    continueGoogle: 'Continue with Google',
    continueGitHub: 'Continue with GitHub',
    orWithEmail: 'or with email',
    noAccount: 'Need an account?',
    haveAccount: 'Already have an account?',
    backToSignIn: 'Back to sign in',
    sendReset: 'Send reset link',
    checkEmail: 'Check your email to confirm your account or reset your password.',
    authNotConfigured: 'Cloud auth is not configured in this environment. You can keep editing in Guest Mode.',
    profileTitle: 'Account & Storage',
    saveProfile: 'Save profile',
    storageUsed: 'Cloud storage',
    exportData: 'Export my data (JSON)',
    deleteAccount: 'Delete account',
    deleteAccountWarn: 'Type DELETE to permanently delete your account, cloud projects, and media.',
    migrateTitle: 'Sync local projects?',
    migrateBody: 'You have local projects stored in this browser. Would you like to sync them to your account?',
    migrateSync: 'Sync to my account',
    migrateKeepLocal: 'Keep local only',
    feedbackTitle: 'Send feedback',
    feedbackCat: 'Category',
    feedbackBug: 'Bug report',
    feedbackFeature: 'Feature request',
    feedbackOther: 'Other',
    feedbackMsg: 'Describe the issue or idea…',
    feedbackDiag: 'Include browser & codec diagnostics (no media or keys)',
    feedbackSend: 'Send feedback',
    feedbackThanks: 'Thanks — your feedback was submitted!',
    updateAvail: 'A new version of Beat Studio is available.',
    reload: 'Reload',
    allCats: 'All',
    useTemplate: 'Use template',
    publishTemplate: 'Publish to gallery',
    footerNote: 'Processed in your browser. Guest projects stay local until you sign in.',
    pricingHeading: 'Simple plans',
    pricingFree: 'Free · 250 MB cloud · 50 projects · Full HD export',
    pricingPro: 'Pro · 5 GB cloud · 500 projects · 4K export (coming soon)',
    backHome: 'Back',
    sessionExpired: 'Session expired — your work is safe locally. Sign in again to resume sync.',
  },
  fa: {
    brand: 'بیت استودیو',
    tagline: 'ویژوال‌های همگام با ریتم برای بیت‌های تو.',
    heroTitle: 'هر بیت را به یک ویژوال حرفه‌ای تبدیل کن.',
    heroSubtitle:
      'استودیوی تحت مرورگر با تایم‌لاین چندلایه به سبک پریمیر، استخراج MIDI از صدا، Auto Edit هوشمند، همگام‌سازی ابری و خروجی استاندارد H.264/AAC MP4.',
    startFree: 'شروع رایگان (بدون ثبت‌نام)',
    signIn: 'ورود',
    signUp: 'ساخت حساب',
    signOut: 'خروج',
    openStudio: 'ورود به استودیو',
    guestBadge: 'حالت مهمان (محلی)',
    recentProjects: 'پروژه‌های اخیر',
    newProject: 'پروژه جدید',
    templates: 'قالب‌ها',
    communityTemplates: 'گالری عمومی',
    builtIn: 'آماده',
    myTemplates: 'قالب‌های من',
    importTemplate: 'وارد کردن قالب',
    account: 'حساب کاربری',
    feedback: 'بازخورد',
    privacy: 'حریم خصوصی',
    terms: 'قوانین استفاده',
    langSwitch: 'EN',
    syncLocal: 'ذخیره محلی',
    syncing: 'در حال همگام‌سازی…',
    synced: 'همگام شد',
    syncOffline: 'آفلاین — ذخیره محلی',
    syncError: 'خطای همگام‌سازی — تلاش مجدد',
    share: 'اشتراک‌گذاری',
    shareTitle: 'اشتراک‌گذاری پروژه',
    shareEnable: 'فعال‌سازی لینک عمومی (فقط خواندنی)',
    shareCopy: 'کپی لینک',
    shareCopied: 'لینک کپی شد',
    shareOpenCopy: 'ساخت یک کپی در استودیوی من',
    shareLoading: 'در حال بارگذاری پروژه اشتراکی…',
    shareNotFound: 'این لینک اشتراکی پیدا نشد یا دیگر عمومی نیست.',
    shareBy: 'ساخته‌شده توسط',
    featTimeline: 'تایم‌لاین حرفه‌ای',
    featTimelineDesc: 'ویرایش چندلایه با تیغ، Ripple Edit/Delete، Snap، مارکر، Slip و Undo/Redo کامل.',
    featMidi: 'MIDI و استخراج نُت',
    featMidiDesc: 'وارد کردن فایل .mid یا استخراج خودکار درامز، ملودی و بیس از آهنگ و استم‌ها.',
    featExport: 'خروجی MP4 استاندارد',
    featExportDesc: 'رندر فریم‌به‌فریم WebCodecs H.264 + AAC با پشتیبان بلادرنگ MediaRecorder.',
    featCloud: 'مهمان + همگام‌سازی ابری',
    featCloudDesc: 'شروع فوری بدون لاگین در IndexedDB و همگام‌سازی روی چند دستگاه پس از ورود.',
    featAutoEdit: 'Auto Edit روی ضرب',
    featAutoEditDesc: 'دریافت امن ویدیوی استوک از طریق پروکسی سرور و کات خودکار روی ریتم.',
    featShare: 'لینک اشتراکی و گالری',
    featShareDesc: 'اشتراک پیش‌نمایش پروژه و استفاده از قالب‌های عمومی کاربران با یک کلیک.',
    authTitleIn: 'ورود به بیت استودیو',
    authTitleUp: 'ساخت حساب کاربری',
    authTitleReset: 'بازیابی رمز عبور',
    email: 'ایمیل',
    password: 'رمز عبور',
    displayName: 'نام نمایشی',
    forgotPassword: 'رمز را فراموش کردید؟',
    continueGoogle: 'ادامه با Google',
    continueGitHub: 'ادامه با GitHub',
    orWithEmail: 'یا با ایمیل',
    noAccount: 'حساب ندارید؟',
    haveAccount: 'قبلاً ثبت‌نام کرده‌اید؟',
    backToSignIn: 'بازگشت به ورود',
    sendReset: 'ارسال لینک بازیابی',
    checkEmail: 'ایمیل خود را برای تایید حساب یا بازیابی رمز بررسی کنید.',
    authNotConfigured: 'سرویس حساب کاربری در این محیط تنظیم نشده است؛ می‌توانید در حالت مهمان ادامه دهید.',
    profileTitle: 'حساب کاربری و فضا',
    saveProfile: 'ذخیره پروفایل',
    storageUsed: 'فضای ابری مصرف‌شده',
    exportData: 'دانلود اطلاعات من (JSON)',
    deleteAccount: 'حذف حساب کاربری',
    deleteAccountWarn: 'برای حذف دائمی حساب، پروژه‌ها و فایل‌های ابری عبارت DELETE را بنویسید.',
    migrateTitle: 'انتقال پروژه‌های محلی؟',
    migrateBody: 'چند پروژه محلی روی این مرورگر دارید. مایلید با حسابتان همگام شوند؟',
    migrateSync: 'همگام‌سازی با حساب',
    migrateKeepLocal: 'فقط محلی بماند',
    feedbackTitle: 'ارسال بازخورد',
    feedbackCat: 'دسته',
    feedbackBug: 'گزارش باگ',
    feedbackFeature: 'پیشنهاد قابلیت',
    feedbackOther: 'سایر',
    feedbackMsg: 'مشکل یا پیشنهاد خود را بنویسید…',
    feedbackDiag: 'ارسال اطلاعات فنی مرورگر و کدک (بدون هیچ فایل یا کلیدی)',
    feedbackSend: 'ارسال',
    feedbackThanks: 'ممنون — بازخورد شما ثبت شد!',
    updateAvail: 'نسخه جدید بیت استودیو آماده است.',
    reload: 'بارگذاری مجدد',
    allCats: 'همه',
    useTemplate: 'استفاده از قالب',
    publishTemplate: 'انتشار در گالری',
    footerNote: 'پردازش داخل مرورگر انجام می‌شود. پروژه‌های مهمان تا قبل از ورود محلی می‌مانند.',
    pricingHeading: 'پلن‌ها',
    pricingFree: 'رایگان · ۲۵۰ مگابایت فضا · ۵۰ پروژه · خروجی Full HD',
    pricingPro: 'حرفه‌ای · ۵ گیگابایت فضا · ۵۰۰ پروژه · خروجی 4K (به‌زودی)',
    backHome: 'بازگشت',
    sessionExpired: 'نشست کاربری منقضی شد — کار شما محلی ذخیره است. برای ادامه همگام‌سازی دوباره وارد شوید.',
  },
};

let currentLocale = 'en';
try {
  const saved = localStorage.getItem('bs_locale');
  if (saved === 'en' || saved === 'fa') currentLocale = saved;
} catch (_) {}

const listeners = new Set();

export function getLocale() {
  return currentLocale;
}

export function t(key) {
  return (DICT[currentLocale] && DICT[currentLocale][key]) || DICT.en[key] || key;
}

export function applyLocaleToDom() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = currentLocale === 'fa' ? 'rtl' : 'ltr';
  document.body.classList.toggle('rtl', currentLocale === 'fa');
}

export function setLocale(loc) {
  if (loc !== 'en' && loc !== 'fa') return;
  currentLocale = loc;
  try {
    localStorage.setItem('bs_locale', loc);
  } catch (_) {}
  applyLocaleToDom();
  listeners.forEach((fn) => {
    try { fn(loc); } catch (_) {}
  });
}

export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
