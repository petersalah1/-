# Ember & Wick | Scented Candles

مشروع تسويق طلابي بـ React وVite وTailwind. المشروع نسخة عرض لمتجر شمع معطّر. الاسم التجاري والصور والأسعار ومدة الاحتراق أمثلة للعرض، ومفيش بيع أو دفع حقيقي.

## شغّل المشروع

فك الضغط وافتح Terminal جوا فولدر `ember-and-wick`. استخدم Node.js 22.12 أو أحدث.

```bash
npm install
npm run dev
```

افتح الرابط اللي هيظهر في الـ Terminal.

## بدّل المنتجات

عدّل `src/data/products.json`. كل منتج له `id` فريد (نص بالإنجليزي من غير مسافات)، و`name`، و`price` كرقم بالجنيه، و`category` للعيلة العطرية، و`notes`، و`grams`، و`burnHours`، و`description`، و`images`. كل صورة فيها `url` للرابط، و`fallback` لنسخة محلية في `public/images`، و`alt` لوصف الصورة. أول صورة بتظهر في الكارت. الأقسام بتتكوّن من ملف المنتجات تلقائيًا. مصادر الصور في `public/photo-credits.txt`.

## ارفع الكود على GitHub

اعمل Repo **فاضي** باسم `ember-and-wick` في حساب `petersalah1` من غير README أو `.gitignore`. بعد كده نفّذ دول من فولدر المشروع (ولو سميت الـ Repo اسم مختلف، عدّل الرابط):

```bash
git init -b main
git add .
git commit -m "Add Ember and Wick store"
git remote add origin https://github.com/petersalah1/ember-and-wick.git
git push -u origin main
```

الأوامر دي بترفع الكود، مش بتنشر الموقع. لو Git طلب تسجيل الدخول، سجّل بحسابك على GitHub.
