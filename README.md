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
- الذكاء الاصطناعي متظبط على **Groq** (`llama-3.3-70b-versatile`) افتراضيًا، والمفتاح بيتحقن وقت البناء من GitHub secret اسمه `GROQ_API_KEY` في `public/config.js` (مش متخزن في الكود).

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

```
Settings → Secrets and variables → Actions → New repository secret
Name: GROQ_API_KEY
```

بدون المفتاح التطبيق يشتغل عادي في الوضع الفوري (instant) بس.

### ملاحظة أمنية

المفتاح المحقون جوه الـAPK ممكن يتستخرج من أي حد ينزّل الـAPK. لو هتوزع التطبيق على ناس كتير، الأحسن تحويل نداء الذكاء الاصطناعي لـ backend (Cloudflare Worker) يحتفظ بالمفتاح عنده.
