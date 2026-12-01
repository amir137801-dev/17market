نسخه اصلاح‌شده سایت ۱۷ مارکت

۱) فایل‌های داخل این پوشه را در ریشه پروژه Cloudflare Pages بارگذاری کنید؛ index.html باید مستقیماً در ریشه باشد.
۲) تنظیمات Supabase در config.js قرار دارد.
۳) این نسخه با ساختار تأییدشده جدول products هماهنگ شده است:
   id, name, description, price, category, image_url, active, created_at
   و از active=true برای نمایش محصولات استفاده می‌کند.
۴) جدول categories برای نمایش دسته‌بندی‌ها مستقیماً خوانده نمی‌شود؛ دسته‌ها از مقدار ستون category محصولات فعال ساخته می‌شوند.
۵) این نسخه فرض می‌کند جدول orders ستون‌های customer_name, phone, address, note, total, status, payment_method را دارد و جدول order_items ستون‌های order_id, product_id, product_name, quantity, unit_price را دارد. پیش از دریافت سفارش واقعی باید ساختار و سیاست‌های RLS این دو جدول هم بررسی شوند.
۶) فایل SQL قبلی را دوباره اجرا نکنید و جدول‌های موجود را حذف نکنید.
۷) پس از انتشار، اگر خطایی نمایش داده شد، متن کامل آن را ارسال کنید.
