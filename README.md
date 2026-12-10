# أثَرْ | ATHAR — منصة رقمنة الآثار وحمايتها تقنياً

مشروع Full-Stack متكامل مبني بـ **Next.js (App Router) + TypeScript + Prisma + PostgreSQL + Tailwind CSS** مع نظام مصادقة وجلسات آمنة، وصلاحيات متعددة الأدوار (RBAC)، وسجل تدقيق غير قابل للتعديل (SHA-256 Hash Chain)، وهوية بصرية مستلهمة من التراث السعودي المعاصر.

---

## 1. التشغيل المحلي (Local Development)

```bash
# 1. تثبيت الحزم
npm install

# 2. نسخ ملف البيئة
cp .env.example .env

# 3. تشغيل PostgreSQL عبر Docker وتطبيق الجداول والبيانات الأولية
docker compose up -d
npx prisma migrate dev --name init
npm run db:seed

# 4. تشغيل الخادم المحلي
npm run dev
```

---

## 2. خطوات الرفع والنشر على Vercel

### الخطوة 1: إنشاء قاعدة بيانات PostgreSQL سحابية
أنشئ قاعدة بيانات PostgreSQL مجانية أو إنتاجية عبر **Neon** أو **Supabase** أو **Vercel Postgres**، وانسخ رابط الاتصال (`DATABASE_URL`).

### الخطوة 2: رفع المشروع إلى GitHub
```bash
git init
git add .
git commit -m "feat: initial ATHAR heritage digitization platform"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

### الخطوة 3: استيراد المشروع في Vercel
1. افتح لوحة تحكم **Vercel** واضغط **Add New > Project**.
2. اختر مستودع المشروع من GitHub.
3. في قسم **Environment Variables** أضف:
   - `DATABASE_URL` = رابط قاعدة بيانات PostgreSQL السحابية.
   - `NODE_ENV` = `production`.
4. اضغط **Deploy** (ملف `vercel.json` و `package.json` مضبوطان لتشغيل `prisma generate` تلقائياً).

### الخطوة 4: ترحيل الجداول وتعبئة الحسابات الأولية في الإنتاج
من جهازك المحلي بعد النشر، شغّل الأمرين التاليين بتمرير رابط قاعدة بيانات الإنتاج:
```bash
DATABASE_URL="رابط_قاعدة_بيانات_الإنتاج" npx prisma migrate deploy
DATABASE_URL="رابط_قاعدة_بيانات_الإنتاج" npm run db:seed
```

---

## 3. حسابات الدخول الافتراضية (بعد تشغيل Seed)

| الدور | البريد الإلكتروني | كلمة المرور | الصلاحيات |
| :--- | :--- | :--- | :--- |
| **مسؤول النظام (`SYSTEM_ADMIN`)** | `admin@turath-guard.sa` | `Admin@2026!` | كافة الصلاحيات وتسجيل الأصول الأثرية |
| **مشرف أمني (`SECURITY_SUPERVISOR`)** | `supervisor@turath-guard.sa` | `Supervisor@2026!` | إرسال قراءات الحساسات ومعالجة التنبيهات |
| **باحث أثري (`RESEARCHER`)** | `researcher@turath-guard.sa` | `Researcher@2026!` | استعراض الأصول والتحقق من سلسلة التدقيق |
