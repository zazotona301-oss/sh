# ورقتي — Warakati

مولّد الجداول والأوراق الجميلة: تكتب نص أو وصف، والتطبيق يطلع لك ورقة منظمة (خطة، ملخص، مصاريف، أفكار) بثيمات مختلفة وتصدير PDF/طباعة.

## التشغيل

```bash
npm install
npm run dev
```

## الأندرويد (إنتاج)

المجلد `android/` غلاف أندرويد أصلي (Kotlin + WebView) بيحمّل نسخة الويب المبنية من جوه الـAPK نفسه:

- التطبيق بيفتح ويشتغل **أوفلاين** بالكامل (كل الملفات جوه الـAPK).
- الإنترنت مطلوب بس لمود الذكاء الاصطناعي ولخطوط جوجل.
- الذكاء الاصطناعي بيشتغل عبر بروكسي على **Cloudflare Pages** (`/api/generate`)، والمفتاح محفوظ كمتغير مشفّر في إعدادات المشروع على Cloudflare باسم `GROQ_API_KEY` — مش في الكود ولا في الـAPK.
- الموقع المباشر: https://warakati.pages.dev

### بناء الـAPK

من GitHub: تبويب **Actions** → «Build Android APK» → **Run workflow**، وبعد ما يخلص نزّل الـAPK من **Artifacts**.

محليًا:

```bash
npm ci && npm run build
mkdir -p android/app/src/main/assets/www && cp -r dist/. android/app/src/main/assets/www/
cd android && gradle :app:assembleDebug
```

الـAPK في `android/app/build/outputs/apk/debug/app-debug.apk`.

### المفتاح

المفتاح بيتحط في Cloudflare: المشروع `warakati` → Settings → Variables and secrets → `GROQ_API_KEY` (مشفّر)، وبعدها إعادة نشر.

بدون المفتاح التطبيق يشتغل عادي في الوضع الفوري (instant) بس.

### ملاحظة أمنية

الواجهة والـAPK بيتكلموا مع البروكسي على Cloudflare، فالمفتاح عمره ما بيوصل للجهاز.
