// Accurate Privacy Policy and Terms of Service pages reflecting Beat Studio's actual data architecture.
import { t, getLocale } from '../core/i18n.js';

export function renderLegal(container, kind, onBack) {
  const isFa = getLocale() === 'fa';
  const isPrivacy = kind === 'privacy';
  const body = isPrivacy
    ? isFa
      ? `
        <h1>سیاست حریم خصوصی بیت استودیو</h1>
        <p>آخرین به‌روزرسانی: دسامبر ۲۰۲۶</p>
        <h2>۱. پردازش محلی و حالت مهمان</h2>
        <p>پردازش صدا، ویدیو، استخراج MIDI و خروجی MP4 تماماً داخل مرورگر شما انجام می‌شود. اگر بدون ورود به حساب کار کنید، پروژه‌ها و فایل‌های رسانه‌ای شما فقط داخل <code>IndexedDB</code> مرورگر خودتان ذخیره می‌شوند.</p>
        <h2>۲. حساب کاربری و فضای ابری (Supabase)</h2>
        <p>در صورت ساخت حساب کاربری، ایمیل، نام نمایشی، تنظیمات زبان، ساختار پروژه‌ها (JSON) و فایل‌های رسانه‌ای شما روی زیرساخت Supabase (منطقه <code>eu-west-1</code>) با کنترل دسترسی <code>Row Level Security</code> و باکت‌های خصوصی ذخیره می‌شوند.</p>
        <h2>۳. سرویس‌های واسط و Auto Edit</h2>
        <p>درخواست‌های جستجوی ویدیوی استوک (Pexels، Pixabay و NASA) از طریق پروکسی سرور روی Cloudflare Workers ارسال می‌شوند تا کلیدهای API محفوظ بمانند. در صورت انتخاب گزینه استفاده از کلید شخصی، کلید فقط در مرورگر شما می‌ماند.</p>
        <h2>۴. حقوق شما و حذف حساب</h2>
        <p>هر زمان می‌توانید از بخش حساب کاربری یک نسخه JSON از اطلاعات خود دانلود کنید یا حساب و تمام داده‌ها و فایل‌های ابری‌تان را به‌طور کامل حذف نمایید.</p>
      `
      : `
        <h1>Beat Studio Privacy Policy</h1>
        <p>Last updated: December 2026</p>
        <h2>1. Local-first processing &amp; Guest Mode</h2>
        <p>Audio analysis, video rendering, MIDI extraction, and MP4 export run entirely in your browser. In Guest Mode, your projects and media stay strictly inside your browser's local <code>IndexedDB</code> storage.</p>
        <h2>2. Accounts &amp; Cloud Sync (Supabase)</h2>
        <p>When you sign in, your email, display name, locale preference, project JSON documents, and uploaded media assets are stored in Supabase (<code>eu-west-1</code>) protected by Postgres <code>Row Level Security</code> and private storage buckets with short-lived signed URLs.</p>
        <h2>3. Stock media proxy &amp; Cloudflare</h2>
        <p>Auto Edit searches (Pexels, Pixabay, NASA) are routed through our Cloudflare Worker proxy so service API keys remain server-side. If you opt into “Use my own API key”, your key is only kept on your device when you check “Remember API key”.</p>
        <h2>4. Data export &amp; account deletion</h2>
        <p>You can export all your profile and project metadata as JSON or permanently delete your account, database records, and stored media files directly from Account Settings.</p>
      `
    : isFa
      ? `
        <h1>قوانین استفاده از بیت استودیو</h1>
        <p>آخرین به‌روزرسانی: دسامبر ۲۰۲۶</p>
        <h2>۱. مالکیت محتوا</h2>
        <p>تمام آهنگ‌ها، ویدیوها، تصاویر و خروجی‌هایی که در بیت استودیو می‌سازید متعلق به خودتان است. هنگام فعال کردن لینک عمومی یک پروژه یا قالب، صرفاً اجازه نمایش و کپی‌برداری (Fork) از تنظیمات آن پروژه را به سایر کاربران می‌دهید.</p>
        <h2>۲. محتوای مجاز و کپی‌رایت</h2>
        <p>شما مسئول داشتن مجوز استفاده از فایل‌های صوتی/تصویری آپلودشده هستید و متعهد می‌شوید از سرویس برای آپلود محتوای غیرقانونی یا نقض حق نشر استفاده نکنید.</p>
        <h2>۳. سهمیه و دسترسی</h2>
        <p>نسخه رایگان شامل ۲۵۰ مگابایت فضای ابری و ۵۰ پروژه همگام‌شده است. برای حفظ امنیت و پایداری سرویس، درخواست‌های جستجو و آپلود محدودیت نرخ (Rate Limit) دارند.</p>
      `
      : `
        <h1>Beat Studio Terms of Service</h1>
        <p>Last updated: December 2026</p>
        <h2>1. Your content</h2>
        <p>You retain full ownership of all audio, video, images, and exported visuals you create. When you enable a public share link or publish a template, you grant others permission to view and fork a copy of that layout.</p>
        <h2>2. Acceptable use &amp; copyright</h2>
        <p>Only upload media you own or have rights to use. Credits returned by stock footage providers (Pexels, Pixabay, NASA) are preserved inside your project metadata and should be attributed when required.</p>
        <h2>3. Quotas &amp; availability</h2>
        <p>The free tier includes 250 MB of cloud storage and up to 50 synced projects. Proxy searches and uploads are rate-limited to protect service availability. The software is provided “as is” without warranty.</p>
      `;

  container.innerHTML = `
    <nav class="bs-nav">
      <a class="bs-brand" id="lg-brand"><span class="brand-dot" aria-hidden="true"></span><span>${t('brand')}</span></a>
      <button class="b" id="lg-back" type="button">${t('backHome')}</button>
    </nav>
    <article class="lg-card">${body}</article>
  `;
  container.querySelector('#lg-back').onclick = onBack;
  container.querySelector('#lg-brand').onclick = onBack;
}
