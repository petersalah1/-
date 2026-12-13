/* كسب ماركت — storefront */
(function () {
  'use strict';

  var DATA = window.KASB || { categories: [], products: [] };
  var CATS = DATA.categories;
  var PRODUCTS = DATA.products;
  var CAT_MAP = {};
  CATS.forEach(function (c) { CAT_MAP[c.slug] = c; });
  var BY_ID = {};
  PRODUCTS.forEach(function (p) { BY_ID[p.id] = p; });

  var CART_KEY = 'kasb_cart_v1';
  var ORD_KEY = 'kasb_orders_v1';
  var PROMO_KEY = 'kasb_promo_v1';
  var FREE_SHIP = 1500;
  var SHIP_FEE = 60;

  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  var cart = load(CART_KEY, []);
  var promo = load(PROMO_KEY, null);
  var listing = { cat: 'all', q: '', sort: 'pop', shown: 12 };
  var view = 'home';

  /* ---------------- helpers ---------------- */
  function load(k, fb) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return Number(n || 0).toLocaleString('en-US'); }
  function egp(n) { return num(n) + ' ج.م'; }
  function catName(slug) { return (CAT_MAP[slug] && CAT_MAP[slug].name) || 'منتجات'; }
  function icon(name) { return '<svg class="ic"><use href="#i-' + name + '"/></svg>'; }
  function disc(p) { return p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0; }

  function stars(r) {
    var full = Math.round(r);
    var out = '<span class="stars">';
    for (var i = 1; i <= 5; i++) out += '<svg class="ic' + (i <= full ? '' : ' off') + '"><use href="#i-star"/></svg>';
    return out + '</span>';
  }

  function cartQty() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function cartItems() {
    return cart.map(function (i) {
      var p = BY_ID[i.id];
      return p ? { p: p, qty: i.qty, line: p.price * i.qty } : null;
    }).filter(Boolean);
  }
  function subtotal() { return cartItems().reduce(function (s, i) { return s + i.line; }, 0); }
  function discount() { return promo && promo.pct ? Math.round(subtotal() * promo.pct / 100) : 0; }
  function shipping() {
    var st = subtotal();
    if (!st) return 0;
    return st - discount() >= FREE_SHIP ? 0 : SHIP_FEE;
  }
  function total() { return Math.max(0, subtotal() - discount() + shipping()); }

  function toast(msg) {
    if (!toastEl) return;
    toastEl.innerHTML = icon('check') + '<span>' + esc(msg) + '</span>';
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  function addToCart(id, qty) {
    var p = BY_ID[id];
    if (!p) return;
    var row = cart.filter(function (i) { return i.id === id; })[0];
    if (row) row.qty = Math.min(99, row.qty + (qty || 1));
    else cart.push({ id: id, qty: Math.min(99, qty || 1) });
    save(CART_KEY, cart);
    syncBadges();
    toast('اتضاف للسلة: ' + p.title);
  }
  function setQty(id, qty) {
    cart = cart.map(function (i) { return i.id === id ? { id: id, qty: Math.max(1, Math.min(99, qty)) } : i; });
    save(CART_KEY, cart); syncBadges(); render();
  }
  function removeFromCart(id) {
    cart = cart.filter(function (i) { return i.id !== id; });
    save(CART_KEY, cart); syncBadges(); render();
  }

  function syncBadges() {
    var n = cartQty();
    ['cartBadge', 'cartBadgeTab'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  function setTab(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.tabbar a'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-tab') === name);
    });
  }

  /* ---------------- cards ---------------- */
  function card(p) {
    var d = disc(p);
    var badge = '';
    if (p.own) badge = '<span class="badge badge-own">منتجنا</span>';
    else if (d) badge = '<span class="badge">-' + d + '%</span>';

    return '' +
      '<article class="pcard">' +
        '<div class="pthumb">' + badge +
          '<a href="#/p/' + p.id + '"><img src="' + esc(p.imgs[0]) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async"></a>' +
          '<button class="padd" data-add="' + p.id + '" aria-label="ضيف ' + esc(p.title) + ' للسلة">' + icon('plus') + '</button>' +
        '</div>' +
        '<div class="pbody">' +
          '<span class="pbrand">' + esc(p.brand) + '</span>' +
          '<a class="ptitle" href="#/p/' + p.id + '">' + esc(p.title) + '</a>' +
          '<div class="prate">' + icon('star') + '<b>' + p.rating.toFixed(1) + '</b><span>(' + num(p.reviews) + ')</span></div>' +
          '<div class="prices">' +
            '<span class="price">' + num(p.price) + ' <small>ج.م</small></span>' +
            (p.old && p.old > p.price ? '<span class="old">' + num(p.old) + '</span>' : '') +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function railHTML(list) {
    return '<div class="rail">' + list.map(card).join('') + '</div>';
  }

  /* ---------------- listing ---------------- */
  function filtered() {
    var q = listing.q.trim().toLowerCase();
    var out = PRODUCTS.filter(function (p) {
      if (listing.cat !== 'all' && p.cat !== listing.cat) return false;
      if (!q) return true;
      return (p.title + ' ' + p.brand + ' ' + p.desc + ' ' + catName(p.cat)).toLowerCase().indexOf(q) > -1;
    });
    if (listing.sort === 'price-asc') out.sort(function (a, b) { return a.price - b.price; });
    else if (listing.sort === 'price-desc') out.sort(function (a, b) { return b.price - a.price; });
    else if (listing.sort === 'rating') out.sort(function (a, b) { return b.rating - a.rating; });
    else out.sort(function (a, b) { return b.reviews - a.reviews; });
    return out;
  }

  function filterChipsHTML() {
    var chips = '<button class="fchip' + (listing.cat === 'all' ? ' on' : '') + '" data-fchip="all">الكل</button>';
    CATS.forEach(function (c) {
      chips += '<button class="fchip' + (listing.cat === c.slug ? ' on' : '') + '" data-fchip="' + c.slug + '">' + esc(c.name) + '</button>';
    });
    return chips;
  }

  function listingHTML() {
    var list = filtered();
    var shown = list.slice(0, listing.shown);
    var more = list.length > shown.length;
    return '' +
      '<div class="filters">' +
        '<div class="fchips" id="fchips">' + filterChipsHTML() + '</div>' +
        '<label class="sortsel">ترتيب:' +
          '<select id="sortSel">' +
            '<option value="pop"' + (listing.sort === 'pop' ? ' selected' : '') + '>الأكثر مبيعًا</option>' +
            '<option value="price-asc"' + (listing.sort === 'price-asc' ? ' selected' : '') + '>السعر من الأقل</option>' +
            '<option value="price-desc"' + (listing.sort === 'price-desc' ? ' selected' : '') + '>السعر من الأعلى</option>' +
            '<option value="rating"' + (listing.sort === 'rating' ? ' selected' : '') + '>الأعلى تقييمًا</option>' +
          '</select>' +
        '</label>' +
      '</div>' +
      '<div id="listingGrid">' + gridHTML(shown, list.length) + '</div>' +
      (more ? '<div class="loadmore"><button class="btn btn-ghost" data-loadmore>عرض المزيد من المنتجات</button></div>' : '');
  }

  function gridHTML(shown, totalCount) {
    if (!shown.length) {
      return '<div class="empty"><b>مفيش نتايج للبحث ده</b>جرّب كلمة تانية أو اختار قسم مختلف.</div>';
    }
    return '<div class="grid">' + shown.map(card).join('') + '</div>' +
      '<p style="text-align:center;color:#98a2b3;font-size:12.5px;margin:16px 0 0">بنتعرض ' + shown.length + ' من ' + totalCount + ' منتج</p>';
  }

  function renderGridOnly() {
    var list = filtered();
    var box = document.getElementById('listingGrid');
    if (box) box.innerHTML = gridHTML(list.slice(0, listing.shown), list.length);
    var chips = document.getElementById('fchips');
    if (chips) chips.innerHTML = filterChipsHTML();
    var more = document.querySelector('[data-loadmore]');
    if (more) more.parentNode.style.display = list.length > listing.shown ? '' : 'none';
  }

  /* ---------------- views ---------------- */
  function heroHTML() {
    return '' +
      '<section class="hero">' +
        '<div class="hero-main">' +
          '<img src="assets/img/hero.webp" alt="شمع إمبر آند عود">' +
          '<div class="hero-copy">' +
            '<span class="eyebrow">' + icon('flame') + ' خط إنتاجنا الخاص</span>' +
            '<h1>شمع <span>إمبر آند عود</span><br>مصنوع بإيدنا، قطعة قطعة</h1>' +
            '<p>شمع صويا طبيعي بفتيل قطني وريحة تفضل معاك لآخر الشمعة. ٨ شمعات و٦ عطور، وكلهم متاحين هنا في السوق وسط كل حاجة تانية.</p>' +
            '<div class="hero-btns">' +
              '<a class="btn btn-primary" href="#/c/candles">تسوق خط الشمع</a>' +
              '<a class="btn btn-ghost" href="#/c/mobiles">اتفرج على الأقسام</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="hero-side">' +
          '<a class="promo promo-a" href="#/c/mobiles">' +
            '<h3>عروض الموبايلات</h3><p>لحد ٢٥٪ خصم على موديلات مختارة</p>' +
            '<span class="link">شوف العروض' + icon('left') + '</span>' +
            '<span class="pic">' + icon('phone') + '</span>' +
          '</a>' +
          '<a class="promo promo-b" href="#/c/home">' +
            '<h3>جهّز بيتك</h3><p>أباجورات وأثاث ومطبخ بسعر كويس</p>' +
            '<span class="link">اتفرج دلوقتي' + icon('left') + '</span>' +
            '<span class="pic">' + icon('sofa') + '</span>' +
          '</a>' +
        '</div>' +
      '</section>';
  }

  function catGridHTML() {
    var tiles = CATS.map(function (c) {
      var n = PRODUCTS.filter(function (p) { return p.cat === c.slug; }).length;
      return '<a class="cat-tile" href="#/c/' + c.slug + '">' +
        '<span class="cat-ico">' + icon(c.icon) + '</span>' +
        '<span>' + esc(c.name) + '</span>' +
        '<small>' + n + ' منتج</small>' +
      '</a>';
    }).join('');
    return '<section class="section"><div class="sec-head"><div><h2>تسوق حسب القسم</h2><p>١٥ قسم و٧١ منتج جاهزين للشحن</p></div></div><div class="cat-grid">' + tiles + '</div></section>';
  }

  function spotlightHTML(tab) {
    tab = tab === 'perfumes' ? 'perfumes' : 'candles';
    var own = PRODUCTS.filter(function (p) { return p.own; });
    var candles = own.filter(function (p) { return p.id.indexOf('own-c') === 0; });
    var perfumes = own.filter(function (p) { return p.id.indexOf('own-p') === 0; });
    var list = tab === 'perfumes' ? perfumes : candles;

    return '' +
      '<section class="spot" id="spot">' +
        '<div class="spot-top">' +
          '<div>' +
            '<div class="spot-mark"><b>Ember &amp; Oud</b><i>منتجنا</i></div>' +
            '<h2>خط الشمع والعطور بتاعنا</h2>' +
            '<p>شمع صويا طبيعي بيتصب على دفعات صغيرة، بفتيل قطني وريحة مدروسة تعيش معاك. ده المنتج اللي المشروع كله بيدور عليه، وموجود هنا وسط باقي السوق.</p>' +
            '<div class="spot-actions">' +
              '<a class="btn btn-amber" href="#/c/candles">شوف كل منتجاتنا</a>' +
              '<a class="btn btn-ghost" href="#/p/own-c1">ابدأ من Amber Embers</a>' +
            '</div>' +
          '</div>' +
          '<div class="spot-stats">' +
            '<div class="stat"><b>٨</b><span>شمعات</span></div>' +
            '<div class="stat"><b>٦</b><span>عطور</span></div>' +
            '<div class="stat"><b>٢٩٠</b><span>يبدأ من (ج.م)</span></div>' +
            '<div class="stat"><b>٣٢</b><span>ساعة حرق</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="tabs">' +
          '<button class="tab' + (tab === 'candles' ? ' on' : '') + '" data-spot-tab="candles">شمع (٨)</button>' +
          '<button class="tab' + (tab === 'perfumes' ? ' on' : '') + '" data-spot-tab="perfumes">عطور (٦)</button>' +
        '</div>' +
        '<div id="spotRail">' + railHTML(list) + '</div>' +
      '</section>';
  }

  function trustHTML() {
    return '' +
      '<section class="trust">' +
        '<div class="trust-item"><span class="ci">' + icon('truck') + '</span><div><b>توصيل ٢-٥ أيام</b><span>لكل محافظات مصر</span></div></div>' +
        '<div class="trust-item"><span class="ci">' + icon('wallet') + '</span><div><b>دفع عند الاستلام</b><span>أو بطاقة أونلاين</span></div></div>' +
        '<div class="trust-item"><span class="ci">' + icon('return') + '</span><div><b>إرجاع ١٤ يوم</b><span>لو المنتج مش زي الوصف</span></div></div>' +
        '<div class="trust-item"><span class="ci">' + icon('support') + '</span><div><b>دعم كل يوم</b><span>من ١٠ ص لـ ١٠ م</span></div></div>' +
      '</section>';
  }

  function viewHome() {
    view = 'home';
    document.title = 'كسب ماركت | سوقك لكل حاجة';
    listing.cat = 'all';
    var deals = PRODUCTS.filter(function (p) { return disc(p) > 0; })
      .sort(function (a, b) { return disc(b) - disc(a); }).slice(0, 8);

    app.innerHTML = '<div class="wrap">' +
      heroHTML() + catGridHTML() + spotlightHTML('candles') +
      '<section class="section"><div class="sec-head"><div><h2>عروض النهاردة</h2><p>خصومات لحد ٢٥٪ على منتجات مختارة</p></div>' +
        '<a class="sec-link" href="#/c/mobiles">كل العروض' + icon('left') + '</a></div>' + railHTML(deals) + '</section>' +
      '<section class="section"><div class="sec-head"><div><h2>كل المنتجات</h2><p id="listingCount">' + PRODUCTS.length + ' منتج في السوق</p></div></div>' + listingHTML() + '</section>' +
      trustHTML() +
    '</div>';
    setTab('home');
  }

  function viewCategory(slug) {
    var c = CAT_MAP[slug];
    if (!c) { location.hash = '#/'; return; }
    view = 'category';
    document.title = c.name + ' | كسب ماركت';
    listing.cat = slug; listing.q = ''; listing.shown = 12;
    var count = PRODUCTS.filter(function (p) { return p.cat === slug; }).length;
    var head = slug === 'candles'
      ? '<p class="count">خط إنتاجنا الخاص — شمع وعطور إمبر آند عود</p>'
      : '<p class="count">' + count + ' منتج</p>';

    app.innerHTML = '<div class="wrap">' +
      '<div class="crumbs"><a href="#/">الرئيسية</a>' + icon('left') + '<span>' + esc(c.name) + '</span></div>' +
      '<div class="page-head"><h1>' + esc(c.name) + '</h1>' + head + '</div>' +
      (slug === 'candles' ? spotlightHTML('candles') : '') +
      '<div style="margin-top:18px">' + listingHTML() + '</div>' +
    '</div>';
    setTab(slug === 'candles' ? 'candles' : 'home');
  }

  function viewSearch(q) {
    view = 'search';
    listing.q = q; listing.cat = 'all'; listing.shown = 12;
    document.title = 'بحث: ' + q + ' | كسب ماركت';
    var n = filtered().length;
    app.innerHTML = '<div class="wrap">' +
      '<div class="crumbs"><a href="#/">الرئيسية</a>' + icon('left') + '<span>نتايج البحث</span></div>' +
      '<div class="page-head"><h1>نتايج البحث عن «' + esc(q) + '»</h1><p class="count">' + n + ' منتج</p></div>' +
      listingHTML() +
    '</div>';
    setTab('home');
  }

  function viewProduct(id) {
    var p = BY_ID[id];
    if (!p) { location.hash = '#/'; return; }
    view = 'product';
    document.title = p.title + ' | كسب ماركت';
    var d = disc(p);
    var related = PRODUCTS.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
    var low = p.stock <= 8;

    app.innerHTML = '<div class="wrap">' +
      '<div class="crumbs"><a href="#/">الرئيسية</a>' + icon('left') +
        '<a href="#/c/' + p.cat + '">' + esc(catName(p.cat)) + '</a>' + icon('left') +
        '<span>' + esc(p.title) + '</span></div>' +

      '<div class="pdp">' +
        '<div class="gallery">' +
          '<div class="gmain"><img id="gmainImg" src="' + esc(p.imgs[0]) + '" alt="' + esc(p.title) + '"></div>' +
          (p.imgs.length > 1 ? '<div class="gthumbs">' + p.imgs.map(function (src, i) {
            return '<button class="gthumb' + (i === 0 ? ' on' : '') + '" data-thumb="' + esc(src) + '"><img src="' + esc(src) + '" alt=""></button>';
          }).join('') + '</div>' : '') +
        '</div>' +

        '<div class="pinfo">' +
          (p.own ? '<span class="own-flag">' + icon('flame') + ' من إنتاجنا — Ember &amp; Oud</span>' : '<span class="pbrand" style="font-size:12px">' + esc(p.brand) + '</span>') +
          '<h1>' + esc(p.title) + '</h1>' +
          '<div class="pmeta">' +
            '<span style="display:flex;align-items:center;gap:5px">' + stars(p.rating) + '<b style="color:#101828">' + p.rating.toFixed(1) + '</b> (' + num(p.reviews) + ' تقييم)</span>' +
            '<span>القسم: <a href="#/c/' + p.cat + '" style="color:#b45309;font-weight:600">' + esc(catName(p.cat)) + '</a></span>' +
          '</div>' +

          '<div class="pricebox">' +
            '<div class="priceline">' +
              '<span class="now">' + num(p.price) + ' <small>ج.م</small></span>' +
              (p.old && p.old > p.price ? '<span class="was">' + num(p.old) + ' ج.م</span><span class="savepill">وفّر ' + num(p.old - p.price) + ' ج.م (' + d + '٪)</span>' : '') +
            '</div>' +
            '<div class="stockline"><span class="dot' + (low ? ' low' : '') + '"></span>' +
              (low ? 'آخر ' + p.stock + ' قطع في المخزن' : 'متوفر — ' + p.stock + ' قطعة في المخزن') +
            '</div>' +
          '</div>' +

          '<div class="buyrow">' +
            '<div class="qty"><button data-qdec aria-label="أقل">' + icon('minus') + '</button>' +
              '<input id="pdpQty" type="text" value="1" inputmode="numeric" aria-label="الكمية">' +
              '<button data-qinc aria-label="أكتر">' + icon('plus') + '</button></div>' +
            '<button class="btn btn-primary" data-add-qty="' + p.id + '">' + icon('cart') + ' ضيف للسلة</button>' +
            '<button class="btn btn-amber" data-buy-now="' + p.id + '">اشتري دلوقتي</button>' +
          '</div>' +

          '<div class="perks">' +
            '<div class="perk">' + icon('truck') + '<div><b>توصيل ٢-٥ أيام</b><span>مجاني فوق ١٥٠٠ ج.م</span></div></div>' +
            '<div class="perk">' + icon('wallet') + '<div><b>الدفع عند الاستلام</b><span>أو بطاقة أونلاين</span></div></div>' +
            '<div class="perk">' + icon('return') + '<div><b>إرجاع ١٤ يوم</b><span>بشرط الحالة الأصلية</span></div></div>' +
            '<div class="perk">' + icon('shield') + '<div><b>ضمان الجودة</b><span>منتج مفحوص قبل الشحن</span></div></div>' +
          '</div>' +

          '<div class="detail-blocks">' +
            '<div class="dblock"><h3>الوصف</h3><p>' + esc(p.desc) + '</p></div>' +
            (p.specs ? '<div class="dblock"><h3>المواصفات</h3><table class="specs">' + p.specs.map(function (s) {
              return '<tr><td>' + esc(s[0]) + '</td><td>' + esc(s[1]) + '</td></tr>';
            }).join('') + '</table></div>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +

      (related.length ? '<section class="section"><div class="sec-head"><div><h2>حاجات شبه كده</h2></div><a class="sec-link" href="#/c/' + p.cat + '">شوف القسم كله' + icon('left') + '</a></div><div class="rail-grid">' + related.map(card).join('') + '</div></section>' : '') +
    '</div>';
    setTab(p.cat === 'candles' ? 'candles' : 'home');
  }

  function viewCart() {
    view = 'cart';
    document.title = 'السلة | كسب ماركت';
    var items = cartItems();

    if (!items.length) {
      app.innerHTML = '<div class="wrap"><div class="page-head"><h1>السلة</h1></div>' +
        '<div class="empty"><b>السلة فاضية</b>لسه مضفتش حاجة. ابدأ من الأقسام أو من خط الشمع بتاعنا.' +
        '<div style="margin-top:16px"><a class="btn btn-primary" href="#/">اتفرج على المنتجات</a></div></div></div>';
      setTab('cart'); return;
    }

    app.innerHTML = '<div class="wrap">' +
      '<div class="page-head"><h1>السلة</h1><p class="count">' + cartQty() + ' قطعة</p></div>' +
      '<div class="cart-layout">' +
        '<div class="cart-list">' + items.map(function (i) {
          var p = i.p;
          return '<div class="citem">' +
            '<a class="cimg" href="#/p/' + p.id + '"><img src="' + esc(p.imgs[0]) + '" alt="' + esc(p.title) + '"></a>' +
            '<div class="cinfo"><b>' + esc(p.title) + '</b><span>' + esc(p.brand) + ' · ' + esc(catName(p.cat)) + '</span>' +
              '<div class="cqty"><div class="qty">' +
                '<button data-cdec="' + p.id + '">' + icon('minus') + '</button>' +
                '<input value="' + i.qty + '" readonly aria-label="الكمية">' +
                '<button data-cinc="' + p.id + '">' + icon('plus') + '</button>' +
              '</div>' +
              '<button class="crm" data-remove="' + p.id + '" aria-label="امسح">' + icon('trash') + '</button></div>' +
            '</div>' +
            '<div class="cline">' + egp(i.line) + '</div>' +
          '</div>';
        }).join('') + '</div>' +

        '<div class="summary">' +
          '<h3>ملخص الطلب</h3>' +
          '<div class="srow"><span>المجموع الفرعي</span><b>' + egp(subtotal()) + '</b></div>' +
          (discount() ? '<div class="srow" style="color:#0e7a55"><span>خصم (' + esc(promo.code) + ')</span><b>-' + egp(discount()) + '</b></div>' : '') +
          '<div class="srow"><span>الشحن</span><b>' + (shipping() ? egp(shipping()) : 'مجاني') + '</b></div>' +
          '<div class="srow total"><span>الإجمالي</span><span>' + egp(total()) + '</span></div>' +
          '<div class="promo">' +
            '<input id="promoInput" placeholder="كود خصم" value="' + (promo ? esc(promo.code) : '') + '">' +
            '<button data-promo>تطبيق</button>' +
          '</div>' +
          (promo ? '<div class="promo-ok">' + icon('check') + ' الكود شغال — خصم ' + promo.pct + '٪</div>' : '<div style="font-size:11.5px;color:#98a2b3;margin:-4px 0 10px">جرّب كود <b>EMBER10</b></div>') +
          '<a class="btn btn-primary btn-block" href="#/checkout">إتمام الطلب</a>' +
          '<a class="btn btn-ghost btn-block" href="#/" style="margin-top:9px">كمّل تسوق</a>' +
          '<p style="font-size:11.5px;color:#98a2b3;margin:14px 0 0">الشحن مجاني للطلبات فوق ' + egp(FREE_SHIP) + '</p>' +
        '</div>' +
      '</div>' +
    '</div>';
    setTab('cart');
  }

  var GOVS = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الدقهلية','الشرقية','المنوفية','الغربية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];

  function viewCheckout() {
    view = 'checkout';
    document.title = 'إتمام الطلب | كسب ماركت';
    var items = cartItems();
    if (!items.length) { location.hash = '#/cart'; return; }

    app.innerHTML = '<div class="wrap">' +
      '<div class="page-head"><h1>إتمام الطلب</h1><p class="count">خطوة واحدة وخلصنا</p></div>' +
      '<div class="cart-layout">' +
        '<form class="form" id="checkoutForm" novalidate>' +
          '<h3 style="margin:0 0 16px;font-size:16px">بيانات التوصيل</h3>' +
          '<div class="frow">' +
            '<div class="field"><label for="fName">الاسم بالكامل</label><input id="fName" name="name" placeholder="مثال: بيتر صلاح" autocomplete="name"><span class="errmsg">اكتب الاسم (٣ حروف على الأقل)</span></div>' +
            '<div class="field"><label for="fPhone">رقم الموبايل</label><input id="fPhone" name="phone" placeholder="01xxxxxxxxx" inputmode="tel" autocomplete="tel"><span class="errmsg">رقم مصري صحيح: ١١ رقم يبدأ بـ 010 أو 011 أو 012 أو 015</span></div>' +
          '</div>' +
          '<div class="frow">' +
            '<div class="field"><label for="fGov">المحافظة</label><select id="fGov" name="gov"><option value="">اختار المحافظة</option>' +
              GOVS.map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select><span class="errmsg">اختار المحافظة</span></div>' +
            '<div class="field"><label for="fCity">المدينة / الحي</label><input id="fCity" name="city" placeholder="مثال: بني سويف، حي الزهور"><span class="errmsg">اكتب المدينة أو الحي</span></div>' +
          '</div>' +
          '<div class="field"><label for="fAddr">العنوان بالتفصيل</label><input id="fAddr" name="address" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"><span class="errmsg">اكتب العنوان بالتفصيل (١٠ حروف على الأقل)</span></div>' +
          '<div class="field"><label for="fNotes">ملاحظات (اختياري)</label><textarea id="fNotes" name="notes" placeholder="وقت التوصيل المناسب أو أي ملاحظة"></textarea></div>' +

          '<h3 style="margin:8px 0 12px;font-size:16px">طريقة الدفع</h3>' +
          '<div class="pay-opt">' +
            '<label class="pay-card sel"><input type="radio" name="pay" value="cod" checked><span><b>الدفع عند الاستلام</b><span>تدفع للمندوب لما يوصلك</span></span></label>' +
            '<label class="pay-card"><input type="radio" name="pay" value="card"><span><b>بطاقة أونلاين</b><span>فيزا / ماستركارد (محاكاة)</span></span></label>' +
          '</div>' +
          '<button class="btn btn-primary btn-block" type="submit" style="margin-top:10px">تأكيد الطلب — ' + egp(total()) + '</button>' +
          '<p style="font-size:11.5px;color:#98a2b3;margin:12px 0 0">بالضغط على «تأكيد الطلب» أنت موافق على سياسة الاسترجاع. النسخة دي عرض تجريبي ومفيش دفع حقيقي.</p>' +
        '</form>' +

        '<div class="summary">' +
          '<h3>ملخص الطلب</h3>' +
          items.map(function (i) {
            return '<div class="srow"><span style="max-width:70%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(i.p.title) + ' × ' + i.qty + '</span><b>' + egp(i.line) + '</b></div>';
          }).join('') +
          '<div class="srow" style="border-top:1px solid #e6e8ee;margin-top:8px;padding-top:10px"><span>المجموع الفرعي</span><b>' + egp(subtotal()) + '</b></div>' +
          (discount() ? '<div class="srow" style="color:#0e7a55"><span>خصم</span><b>-' + egp(discount()) + '</b></div>' : '') +
          '<div class="srow"><span>الشحن</span><b>' + (shipping() ? egp(shipping()) : 'مجاني') + '</b></div>' +
          '<div class="srow total"><span>الإجمالي</span><span>' + egp(total()) + '</span></div>' +
          '<a class="btn btn-ghost btn-block" href="#/cart" style="margin-top:12px">رجوع للسلة</a>' +
        '</div>' +
      '</div>' +
    '</div>';

    var form = document.getElementById('checkoutForm');
    Array.prototype.forEach.call(form.querySelectorAll('.pay-card'), function (lab) {
      lab.addEventListener('click', function () {
        Array.prototype.forEach.call(form.querySelectorAll('.pay-card'), function (l) { l.classList.remove('sel'); });
        lab.classList.add('sel');
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (placeOrder(form)) { /* routed */ }
    });
    setTab('cart');
  }

  function fieldError(el, bad) {
    var wrap = el.closest('.field');
    if (wrap) wrap.classList.toggle('err', bad);
    return !bad;
  }

  function placeOrder(form) {
    var els = form.elements;
    var name = els['name'], phone = els['phone'], gov = els['gov'], city = els['city'], addr = els['address'];
    var ok = true;
    ok = fieldError(name, name.value.trim().length < 3) && ok;
    ok = fieldError(phone, !/^01[0125][0-9]{8}$/.test(phone.value.replace(/\s|-/g, ''))) && ok;
    ok = fieldError(gov, !gov.value) && ok;
    ok = fieldError(city, city.value.trim().length < 2) && ok;
    ok = fieldError(addr, addr.value.trim().length < 10) && ok;
    if (!ok) { var first = form.querySelector('.field.err input, .field.err select'); if (first) first.focus(); return false; }

    var items = cartItems();
    var order = {
      num: 'KSB-' + String(Date.now()).slice(-6),
      date: new Date().toISOString(),
      items: items.map(function (i) { return { id: i.p.id, title: i.p.title, price: i.p.price, qty: i.qty, img: i.p.imgs[0] }; }),
      subtotal: subtotal(), discount: discount(), shipping: shipping(), total: total(),
      name: name.value.trim(), phone: phone.value.trim(), gov: gov.value, city: city.value.trim(),
      address: addr.value.trim(), notes: (els['notes'] && els['notes'].value.trim()) || '',
      pay: (form.querySelector('input[name="pay"]:checked') || {}).value || 'cod'
    };
    var orders = load(ORD_KEY, []);
    orders.unshift(order);
    save(ORD_KEY, orders);
    cart = []; save(CART_KEY, cart); promo = null; save(PROMO_KEY, promo);
    syncBadges();
    location.hash = '#/order/' + order.num;
    return true;
  }

  function viewOrder(num) {
    view = 'order';
    var orders = load(ORD_KEY, []);
    var o = orders.filter(function (x) { return x.num === num; })[0];
    document.title = 'تم الطلب | كسب ماركت';
    if (!o) { location.hash = '#/'; return; }
    app.innerHTML = '<div class="wrap"><div class="done">' +
      '<div class="done-ico">' + icon('check') + '</div>' +
      '<h1>تم استلام طلبك</h1>' +
      '<p>هنكلمك على ' + esc(o.phone) + ' لتأكيد التوصيل، والشحن جاي خلال ٢-٥ أيام عمل.</p>' +
      '<div class="ordbox">' +
        '<div class="onum"><span>رقم الطلب</span><b>' + esc(o.num) + '</b></div>' +
        '<div class="olist">' + o.items.map(function (i) {
          return '<div><span>' + esc(i.title) + ' × ' + i.qty + '</span><b>' + egp(i.price * i.qty) + '</b></div>';
        }).join('') + '</div>' +
        '<div class="olist" style="border-top:1px solid #e6e8ee;margin-top:12px;padding-top:10px">' +
          '<div><span>الشحن</span><b>' + (o.shipping ? egp(o.shipping) : 'مجاني') + '</b></div>' +
          (o.discount ? '<div><span>الخصم</span><b>-' + egp(o.discount) + '</b></div>' : '') +
          '<div style="font-weight:800;color:#101828"><span>الإجمالي</span><span>' + egp(o.total) + '</span></div>' +
          '<div><span>طريقة الدفع</span><b>' + (o.pay === 'cod' ? 'عند الاستلام' : 'بطاقة أونلاين') + '</b></div>' +
        '</div>' +
        '<div class="olist" style="margin-top:12px"><div><span>التوصيل لـ</span><b style="max-width:60%;text-align:end">' + esc(o.name) + ' — ' + esc(o.address) + '، ' + esc(o.city) + '، ' + esc(o.gov) + '</b></div></div>' +
      '</div>' +
      '<a class="btn btn-primary" href="#/">كمّل تسوق</a>' +
      '<a class="btn btn-ghost" href="#/orders" style="margin-inline-start:8px">طلباتي</a>' +
      '<p class="demo-line">دي نسخة عرض لمشروع تسويق — الطلب ده تجريبي ومفيش دفع أو شحن حقيقي.</p>' +
    '</div></div>';
    setTab('orders');
  }

  function viewOrders() {
    view = 'orders';
    document.title = 'طلباتي | كسب ماركت';
    var orders = load(ORD_KEY, []);
    var body = orders.length
      ? '<div class="orders">' + orders.map(function (o) {
          var d = new Date(o.date);
          return '<div class="ocard">' +
            '<div class="ocard-top"><b>' + esc(o.num) + '</b><span class="ostatus">تم الاستلام</span></div>' +
            '<div class="ometa">' + d.toLocaleDateString('ar-EG') + ' · ' + o.items.length + ' منتج · ' + egp(o.total) + '</div>' +
            '<div class="olist" style="margin-top:10px">' + o.items.map(function (i) {
              return '<div><span>' + esc(i.title) + ' × ' + i.qty + '</span><span>' + egp(i.price * i.qty) + '</span></div>';
            }).join('') + '</div>' +
          '</div>';
        }).join('') + '</div>'
      : '<div class="empty"><b>مفيش طلبات لسه</b>أول ما تعمل طلب هيظهر هنا برقمه وتفاصيله.' +
        '<div style="margin-top:16px"><a class="btn btn-primary" href="#/">ابدأ التسوق</a></div></div>';

    app.innerHTML = '<div class="wrap"><div class="page-head"><h1>طلباتي</h1><p class="count">' + orders.length + ' طلب</p></div>' + body + '</div>';
    setTab('orders');
  }

  /* ---------------- router ---------------- */
  function route() {
    var h = (location.hash || '#/').replace(/^#/, '');
    var parts = h.split('/').filter(Boolean);
    if (!parts.length) return viewHome();
    var a = parts[0];
    if (a === 'c' && parts[1]) return viewCategory(decodeURIComponent(parts[1]));
    if (a === 'p' && parts[1]) return viewProduct(decodeURIComponent(parts[1]));
    if (a === 'cart') return viewCart();
    if (a === 'checkout') return viewCheckout();
    if (a === 'order' && parts[1]) return viewOrder(decodeURIComponent(parts[1]));
    if (a === 'orders') return viewOrders();
    if (a === 's') return viewSearch(decodeURIComponent(parts.slice(1).join('/') || ''));
    return viewHome();
  }

  function render() { route(); window.scrollTo({ top: 0, behavior: 'auto' }); }

  /* ---------------- nav chips ---------------- */
  function buildNav() {
    var box = document.getElementById('navChips');
    var html = '<a class="chip" href="#/">' + icon('grid') + 'كل الأقسام</a>';
    CATS.forEach(function (c) {
      html += '<a class="chip' + (c.slug === 'candles' ? ' own-chip' : '') + '" href="#/c/' + c.slug + '">' + icon(c.icon) + esc(c.name) + '</a>';
    });
    box.innerHTML = html;
  }

  function markNav() {
    var h = (location.hash || '#/').replace(/^#/, '');
    Array.prototype.forEach.call(document.querySelectorAll('#navChips .chip'), function (a) {
      var href = a.getAttribute('href').replace(/^#/, '');
      a.classList.toggle('on', href === h);
    });
  }

  /* ---------------- global events ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-add-qty],[data-buy-now],[data-qinc],[data-qdec],[data-cinc],[data-cdec],[data-remove],[data-thumb],[data-spot-tab],[data-fchip],[data-loadmore],[data-promo]');
    if (!t) return;

    if (t.hasAttribute('data-add')) {
      e.preventDefault();
      addToCart(t.getAttribute('data-add'), 1);
      return;
    }
    if (t.hasAttribute('data-add-qty')) {
      e.preventDefault();
      var qEl = document.getElementById('pdpQty');
      addToCart(t.getAttribute('data-add-qty'), Math.max(1, parseInt(qEl && qEl.value, 10) || 1));
      return;
    }
    if (t.hasAttribute('data-buy-now')) {
      e.preventDefault();
      var qb = document.getElementById('pdpQty');
      addToCart(t.getAttribute('data-buy-now'), Math.max(1, parseInt(qb && qb.value, 10) || 1));
      location.hash = '#/cart';
      return;
    }
    if (t.hasAttribute('data-qinc') || t.hasAttribute('data-qdec')) {
      var inp = document.getElementById('pdpQty');
      var v = parseInt(inp.value, 10) || 1;
      inp.value = Math.max(1, Math.min(99, v + (t.hasAttribute('data-qinc') ? 1 : -1)));
      return;
    }
    if (t.hasAttribute('data-cinc')) { var i1 = cart.filter(function (x) { return x.id === t.getAttribute('data-cinc'); })[0]; if (i1) setQty(i1.id, i1.qty + 1); return; }
    if (t.hasAttribute('data-cdec')) {
      var id2 = t.getAttribute('data-cdec');
      var i2 = cart.filter(function (x) { return x.id === id2; })[0];
      if (i2 && i2.qty <= 1) removeFromCart(id2); else if (i2) setQty(id2, i2.qty - 1);
      return;
    }
    if (t.hasAttribute('data-remove')) { removeFromCart(t.getAttribute('data-remove')); toast('اتشال من السلة'); return; }
    if (t.hasAttribute('data-thumb')) {
      document.getElementById('gmainImg').src = t.getAttribute('data-thumb');
      Array.prototype.forEach.call(document.querySelectorAll('.gthumb'), function (x) { x.classList.remove('on'); });
      t.classList.add('on');
      return;
    }
    if (t.hasAttribute('data-spot-tab')) {
      var tab = t.getAttribute('data-spot-tab');
      var list = PRODUCTS.filter(function (p) {
        return tab === 'perfumes' ? p.id.indexOf('own-p') === 0 : p.id.indexOf('own-c') === 0;
      });
      document.getElementById('spotRail').innerHTML = railHTML(list);
      Array.prototype.forEach.call(document.querySelectorAll('[data-spot-tab]'), function (x) { x.classList.remove('on'); });
      t.classList.add('on');
      return;
    }
    if (t.hasAttribute('data-fchip')) {
      listing.cat = t.getAttribute('data-fchip');
      listing.shown = 12;
      renderGridOnly();
      return;
    }
    if (t.hasAttribute('data-loadmore')) {
      listing.shown += 12;
      renderGridOnly();
      return;
    }
    if (t.hasAttribute('data-promo')) {
      var input = document.getElementById('promoInput');
      var code = (input.value || '').trim().toUpperCase();
      if (code === 'EMBER10') { promo = { code: code, pct: 10 }; save(PROMO_KEY, promo); toast('اتطبق كود EMBER10 — خصم ١٠٪'); render(); }
      else if (!code) { promo = null; save(PROMO_KEY, null); render(); }
      else { toast('الكود مش صحيح'); }
      return;
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'sortSel') { listing.sort = e.target.value; listing.shown = 12; renderGridOnly(); }
  });

  var searchInput = document.getElementById('searchInput');
  var searchForm = document.getElementById('searchForm');
  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = searchInput.value.trim();
    if (!q) { location.hash = '#/'; return; }
    if (view === 'search' && location.hash.indexOf('#/s/') === 0) {
      listing.q = q; renderGridOnly();
    } else {
      location.hash = '#/s/' + encodeURIComponent(q);
    }
  });
  var st = null;
  searchInput.addEventListener('input', function () {
    clearTimeout(st);
    var q = searchInput.value;
    st = setTimeout(function () {
      if (view === 'home' || view === 'category' || view === 'search') {
        listing.q = q; listing.shown = 12;
        if (document.getElementById('listingGrid')) renderGridOnly();
      }
    }, 180);
  });

  window.addEventListener('hashchange', function () { render(); markNav(); });

  /* ---------------- boot ---------------- */
  buildNav();
  route();
  markNav();
  syncBadges();
})();
