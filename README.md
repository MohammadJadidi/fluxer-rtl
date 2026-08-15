# fluxer-rtl

**افزونه راست‌چین برای چت فلاکسر**<br>
**RTL support for Fluxer Chat**

[فارسی](#فارسی) · [English](#english)

## فارسی

`fluxer-rtl` یک افزونهٔ متن‌باز Chrome برای راست‌چین‌کردن بخش چت Fluxer است. این افزونه بدون تغییر جهت کل وب‌سایت، فقط پیام‌ها، کادر نوشتن، نام و آواتار کاربران، پاسخ‌ها، تصاویر و پیوست‌ها را برای متن فارسی بهینه می‌کند.

### امکانات

- راست‌چین‌کردن متن پیام‌ها و کادر نوشتن
- چیدمان صحیح نام، آواتار، Reply، تصاویر، Embedها و پیوست‌ها
- فونت وزیر به‌صورت داخلی و بدون دریافت فونت از اینترنت
- تبدیل تاریخ‌ها به تقویم شمسی و ارقام فارسی
- نمایش جمع‌وجور ساعت بدون جابه‌جاکردن متن پیام
- کلید فعال/غیرفعال‌کردن افزونه
- فعال‌سازی جداگانه برای نسخه‌های self-hosted

### سازگاری

- Fluxer Web: `https://web.fluxer.app`
- Fluxer Canary: `https://web.canary.fluxer.app`
- Kanda Chat: `https://circle.kanda.ir`
- نسخه‌های self-hosted روی هر دامنهٔ HTTP یا HTTPS
- نسخه‌های مختلف Fluxer با استفاده از selectorهای پایدار و fallbackهای سازگار

دامنه‌های رسمی به‌صورت خودکار پشتیبانی می‌شوند. برای یک نسخهٔ self-hosted، صفحهٔ Fluxer را باز کنید و در پنجرهٔ افزونه روی **فعال‌سازی روی این دامنه** بزنید. مجوز فقط برای همان دامنه درخواست می‌شود.

### نصب دستی

1. فایل ZIP آخرین Release را دانلود و Extract کنید.
2. آدرس `chrome://extensions` را در Chrome باز کنید.
3. گزینهٔ **Developer mode** را روشن کنید.
4. روی **Load unpacked** بزنید.
5. پوشه‌ای را انتخاب کنید که فایل `manifest.json` مستقیماً داخل آن قرار دارد.

### حریم خصوصی

این افزونه هیچ پیام یا اطلاعاتی را ارسال یا ذخیره نمی‌کند. دسترسی دامنه‌های self-hosted فقط با تأیید خود کاربر و برای همان دامنه فعال می‌شود.

## English

`fluxer-rtl` is an open-source Chrome extension that adds polished RTL support to Fluxer Chat. It adjusts only the chat experience—not the entire website—including messages, the composer, author details, replies, images, and attachments.

### Features

- RTL message text and composer
- Correct alignment for names, avatars, replies, images, embeds, and attachments
- Bundled Vazir regular and bold fonts with no remote font requests
- Persian calendar dates and Persian digits
- Compact timestamps that do not push message content away
- Reversible global on/off switch
- Per-origin opt-in for self-hosted Fluxer deployments

### Compatibility

- Fluxer Web: `https://web.fluxer.app`
- Fluxer Canary: `https://web.canary.fluxer.app`
- Kanda Chat: `https://circle.kanda.ir`
- Self-hosted deployments on any HTTP or HTTPS origin
- Multiple Fluxer releases through stable selectors and compatibility fallbacks

Official deployments work automatically. For a self-hosted instance, open Fluxer, select the extension, and choose **فعال‌سازی روی این دامنه**. Chrome grants access only to the selected origin.

### Manual installation

1. Download and extract the ZIP from the latest Release.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the extracted folder that directly contains `manifest.json`.

### Privacy

The extension does not transmit or store message contents. Access to a self-hosted deployment is requested only after the user approves that specific origin.

## Development

The extension uses Chrome Manifest V3 and has no build step or runtime dependencies. After editing, reload the extension from `chrome://extensions`, refresh Fluxer, and validate the manifest and JavaScript before packaging.

---

ساخته‌شده توسط / Created by [Mohammad Jadidi](https://github.com/MohammadJadidi)
