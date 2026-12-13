# Rokn Store | Home & Kitchen

مشروع تسويق طلابي بـ React وVite وTailwind. المنتجات أمثلة مؤقتة، ومفيش بيع أو دفع حقيقي.

## شغّل المشروع

فك الضغط وافتح Terminal جوا فولدر `rokn-store`. استخدم Node.js 22.12 أو أحدث.

```bash
npm install
npm run dev
```

افتح الرابط اللي هيظهر في الـ Terminal.

## بدّل المنتجات

عدّل `src/data/products.json`. كل منتج له `id` فريد (نص بالإنجليزي من غير مسافات)، و`name`، و`price` كرقم بالجنيه، و`category`، و`image`، و`description`. اكتب رابط الصورة الكامل في `image`، أو حط الصورة في `public/images` واكتب مسارها زي `images/my-product.jpg`. امسح أو حدّث `imageFallback` لو بدّلت صورة من الأمثلة. الأقسام بتتكوّن من ملف المنتجات تلقائيًا. مصادر الصور في `PHOTOS.md`.

## ارفع الكود على GitHub

اعمل Repo **فاضي** باسم `rokn-store` في حساب `petersalah1` من غير README أو `.gitignore`. بعد كده نفّذ دول من فولدر المشروع (ولو سميت الـ Repo اسم مختلف، عدّل الرابط):

```bash
git init -b main
git add .
git commit -m "Add Rokn store"
git remote add origin https://github.com/petersalah1/rokn-store.git
git push -u origin main
```

الأوامر دي بترفع الكود، مش بتنشر الموقع. لو Git طلب تسجيل الدخول، سجّل بحسابك على GitHub.
# -
