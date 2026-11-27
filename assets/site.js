/* STOVEX tanıtım sitesi: üst çubuk, görünürken beliren bölümler, canlı satış ekranı, telefon indirme çubuğu.
   Sayfa bu dosya olmadan da eksiksiz okunur ve indirme düğmesi çalışır; burası yalnızca hareket ve deneme ekranı ekler. */
(() => {
  const d = document;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tl = k => '₺' + (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- üst çubuk */
  const hdr = $('[data-hdr]');
  const dock = $('[data-dock]');
  const hero = $('.hero');
  const onScroll = () => {
    const y = scrollY;
    hdr && hdr.classList.toggle('is-solid', y > 24);
    // Telefon: giriş bölümü geçilince indirme düğmesi alta sabitlenir; sayfa sonundaki kapanışta gizlenir.
    if (dock && hero) {
      const son = d.documentElement.scrollHeight - innerHeight - 520;
      dock.classList.toggle('is-on', y > hero.offsetHeight - 120 && y < son);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- görünürken beliren bölümler */
  const rv = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(el => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(el => io.observe(el));
  }

  /* ---------- canlı satış ekranı */
  const demo = $('[data-demo]');
  if (demo) {
    const rows = $('[data-rows]', demo), total = $('[data-total]', demo), stamp = $('[data-stamp]', demo);
    const pay = $$('[data-pay]', demo), hint = $('[data-hint]', demo);
    let cart = new Map(), busy = false, touched = false;

    const draw = fresh => {
      rows.textContent = '';
      if (cart.size === 0) {
        const p = d.createElement('p');
        p.className = 'fis__empty';
        p.textContent = 'Sepet boş. Bir ürüne dokunun.';
        rows.append(p);
      }
      let sum = 0;
      for (const [name, it] of cart) {
        sum += it.price * it.qty;
        const li = d.createElement('div'), a = d.createElement('span'), b = d.createElement('span');
        li.className = 'fis__row' + (name === fresh ? ' is-new' : '');
        a.textContent = `${it.qty} × ${name}`;
        b.textContent = tl(it.price * it.qty);
        li.append(a, b);
        rows.append(li);
      }
      total.textContent = tl(sum);
      pay.forEach(b => { b.disabled = cart.size === 0; });
    };

    const add = btn => {
      if (busy) return;
      const name = btn.dataset.name, price = Number(btn.dataset.price);
      const it = cart.get(name) || { price, qty: 0 };
      it.qty += 1;
      cart.set(name, it);
      btn.classList.add('is-hit');
      setTimeout(() => btn.classList.remove('is-hit'), 220);
      draw(name);
    };

    // Sayfadaki hazır iki satır, tarayıcıda da sepetin başlangıcıdır.
    $$('[data-add][data-start]', demo).forEach(b => {
      cart.set(b.dataset.name, { price: Number(b.dataset.price), qty: Number(b.dataset.start) });
    });
    draw();

    $$('[data-add]', demo).forEach(b => b.addEventListener('click', () => {
      if (!touched && hint) { touched = true; hint.textContent = 'Şimdi ödemeyi seçin'; }
      add(b);
    }));

    pay.forEach(b => b.addEventListener('click', () => {
      if (busy || cart.size === 0) return;
      busy = true;
      const debt = b.dataset.pay === 'veresiye';
      stamp.textContent = debt ? 'VERESİYEYE YAZILDI' : 'SATIŞ TAMAM';
      stamp.classList.toggle('is-debt', debt);
      stamp.classList.add('is-on');
      if (hint) hint.textContent = debt ? 'Borç müşterinin hesabına işlendi' : 'Fiş kesildi, stok düştü';
      setTimeout(() => {
        stamp.classList.remove('is-on');
        cart = new Map();
        draw();
        busy = false;
        if (hint) hint.textContent = 'Deneyin: bir ürüne dokunun';
      }, reduce ? 900 : 1700);
    }));
  }

  /* ---------- Windows olmayan cihaz (telefon, Mac): kurulum dosyasının nerede işe yarayacağını söyle */
  if (!/Windows/i.test(navigator.userAgent)) $$('[data-nonwin]').forEach(el => { el.hidden = false; });

  /* ---------- yıl */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
