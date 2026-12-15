# Mitsubishi Galant ES 2009 · كتالوج قطع الغيار ثلاثي الأبعاد

**[افتح الموقع](https://3li7aleem.github.io/galant-3d/)**

دليل تفاعلي بالعربية لجالانت ES الخليجية، كود DJ1A، محرك 2400 سم³ وناقل أوتوماتيكي، إنتاج ديسمبر 2009.

- اسحب لتدوير السيارة واضغط على الجزء نفسه أو على علامة الاختيار. على الهاتف استخدم إصبعين للتقريب.
- اختر الهيكل، المحرك، الشاسيه أو المقصورة. اضغط على صورة المجموعة لفتح الرسم والقائمة.
- يمكنك اختيار رمز PNC المحدد في الرسم لعرض أرقام القطع المطابقة له. في حالة غياب العلامة ابحث من قائمة الرسم.
- ابحث بالعربية أو بالوصف الإنجليزي أو برقم القطعة. يمكنك نسخ رقم OEM أو حفظ القطعة على نفس المتصفح. رابط الصفحة يتغير عند اختيار قطعة لتسهيل مشاركتها.

## أمثلة مباشرة

| القطعة | رقم القطعة | رمز المخطط | صفحة المصدر |
|---|---|---|---|
| [الدينامو](https://3li7aleem.github.io/galant-3d/#122-7) | 1800A145 | 14200A | 122 |
| [المارش](https://3li7aleem.github.io/galant-3d/#45-20) | 1810A001 | 14000A | 45 |
| [المصباح الأمامي الأيسر](https://3li7aleem.github.io/galant-3d/#205-4) | 8301C077 | 80060L | 205 |

## المصدر وحدود الاستخدام

البيانات من نسخة كتالوج PartSouq ‏MMC202408 المرفقة، وعدد صفحاتها 253. يضم الفهرس 195 رسمًا أصليًا، و194 صورة توضيحية، و2642 سطرًا فيها 2093 رقم قطعة مختلفًا. تُعرض الإحالات والرموز التي لا تنطبق وملاحظات البدائل منفصلة عن الأرقام المتاحة. استُبعد غلاف الملف وترويسات الصفحات التي تحمل رقم الشاسيه.

المجسّم تقريب بصري مبرمج، ويجمع القطع في 129 منطقة قابلة للاختيار موزعة على أربع مشاهد. بعض الأجزاء الصغيرة متاحة من قوائم الرسومات والبحث فقط. يطابق التطبيق الرموز المقروءة آليًا في الرسم مع الجدول الموجود في الصفحة نفسها وصفحات تكملته. قد تغيب علامات أو تتغير دقة مواضعها. عند تعدد الخيارات راجع تجهيز السيارة ووصف الجزء ورقم الشاسيه قبل الشراء. LH وRH حسب اتجاه جلوس السائق.

هذا دليل مستقل. تظل العلامات والرسوم لأصحابها. الخط العربي من Noto Sans Arabic بترخيص SIL OFL 1.1 المتاح في [ملف الترخيص](fonts/OFL.txt).

## Development

This is a static site. Serve the repository root or open `index.html` directly. No package installation, external API, 3D engine, analytics, or account is needed. Images are grouped into local files and loaded on demand.

- `model.js` defines the procedural surfaces, `render.js` handles projection, lighting and depth testing, and `viewer.js` handles mouse, keyboard, touch, and visible-surface picking.
- `parts.js` maps selectable regions to the source page and PNC. `app.js` manages search, diagrams, quantities and local bookmarks.
- Run `node tools/verify.cjs` with Node 18 or later to validate all diagrams, image bundles, part mappings and representative 3D picks.
- To regenerate data from the same 253-page edition, use Python with PyMuPDF, Pillow and Tesseract installed. Keep the PDF outside the repository. Run `python tools/extract.py /path/to/catalog.pdf` followed by `python tools/pack.py`. The intermediate JPEG files are ignored. OCR coordinates may vary by Tesseract version.
- GitHub Pages serves the root of `gh-pages`. After verifying changes on `main`, fast-forward `gh-pages` to the verified commit for publication.

