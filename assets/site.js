/* STOVEX tanıtım sitesi: üst çubuk, görünürken beliren öğeler, sabit ekranlı anlatım, kaydırma hareketleri.
   Sayfa bu dosya olmadan da eksiksiz okunur ve indirme düğmesi çalışır.
   Kaydırma düzeni AirviewTR sitesindekiyle aynıdır: Lenis yumuşak kaydırma, GSAP ScrollTrigger'a bağlı;
   hareketler kaydırma konumuna göre ilerler (scrub). Yalnızca geniş ekranda ve hareket azaltma kapalıyken yüklenir. */
(() => {
  const d = document, root = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const buDosya = d.currentScript && d.currentScript.src;
  const IO = 'IntersectionObserver' in window;

  /* ---------- üst çubuk ve telefondaki indirme çubuğu (kaydırma dinlenmez, görünürlük izlenir) */
  const hdr = $('[data-hdr]'), dock = $('[data-dock]'), hero = $('.hero'), son = $('.cta'), ust = $('[data-top]');
  if (IO) {
    if (hdr && ust) new IntersectionObserver(es => hdr.classList.toggle('is-solid', !es[0].isIntersecting)).observe(ust);
    if (dock && hero && son) {
      let heroGecti = false, sonda = false;
      const ciz = () => dock.classList.toggle('is-on', heroGecti && !sonda);
      new IntersectionObserver(es => { heroGecti = !es[0].isIntersecting; ciz(); }).observe(hero);
      new IntersectionObserver(es => { sonda = es[0].isIntersecting; ciz(); }).observe(son);
    }
  }

  /* ---------- görünürken beliren öğeler */
  const rv = $$('.rv,[data-fan]');
  if (reduce || !IO) rv.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    rv.forEach(el => io.observe(el));
  }

  /* ---------- sabit ekranlı anlatım: ortadaki başlık hangisiyse soldaki ekran o olur */
  const tell = $('[data-tellwrap]');
  if (tell && IO) {
    const ekran = new Map($$('[data-tellimg]', tell).map(el => [el.dataset.tellimg, el]));
    const tio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      ekran.forEach((el, k) => el.classList.toggle('is-on', k === e.target.dataset.tell));
    }), { rootMargin: '-45% 0px -45% 0px' });
    $$('[data-tell]', tell).forEach(el => tio.observe(el));
  }

  /* ---------- kaydırma hareketleri */
  const motion = () => {
    const G = window.gsap, ST = window.ScrollTrigger;
    if (!G || !ST) return;
    G.registerPlugin(ST);
    root.classList.add('gs');

    if (window.Lenis && fine) {
      const lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 0.9, anchors: { offset: -84 }, stopInertiaOnNavigate: true });
      lenis.on('scroll', ST.update);
      G.ticker.add(t => lenis.raf(t * 1000));
      G.ticker.lagSmoothing(0);
      window.lenis = lenis;
    }

    // Giriş: pencere kaydırdıkça doğrulur, yazı hafifçe yukarı çekilip söner.
    const pencere = $('.hero__shot .win');
    if (hero && pencere) {
      G.fromTo(pencere, { rotationX: 16, scale: 0.93, transformOrigin: '50% 0%' }, {
        rotationX: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: () => '+=' + Math.round(innerHeight * 0.55), scrub: true },
      });
      G.to($('.hero__copy'), { y: -70, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 55%', scrub: true } });
    }

    // Üç ekran: ortadakinin arkasından iki yana açılır.
    const fan = $('[data-fan]');
    if (fan) {
      const p1 = $('.p1', fan), p2 = $('.p2', fan), p3 = $('.p3', fan);
      if (p1 && p2 && p3) {
        G.set([p1, p2, p3], { x: 0, y: 0, xPercent: -50, yPercent: -50 });
        G.timeline({ scrollTrigger: { trigger: fan, start: 'top 85%', end: 'center 45%', scrub: 0.8 } })
          .fromTo(p2, { xPercent: -50, yPercent: -50, rotation: 0, scale: 0.86 }, { xPercent: -112, yPercent: -44, rotation: -6, scale: 0.9, ease: 'power2.out' }, 0)
          .fromTo(p3, { xPercent: -50, yPercent: -50, rotation: 0, scale: 0.86 }, { xPercent: 12, yPercent: -56, rotation: 5, scale: 0.9, ease: 'power2.out' }, 0)
          .fromTo(p1, { yPercent: -43, scale: 0.94 }, { yPercent: -50, scale: 1, ease: 'power2.out' }, 0);
      }
    }

    // Zaman çizgisi: çizgi kaydırdıkça dolar, sırası gelen adım yanar.
    $$('[data-tl]').forEach(tl => {
      const adimlar = $$(':scope > li', tl);
      ST.create({
        trigger: tl, start: 'top 80%', end: 'bottom 58%',
        onUpdate: self => {
          tl.style.setProperty('--p', self.progress.toFixed(3));
          adimlar.forEach((li, i) => li.classList.toggle('lit', self.progress >= i / adimlar.length + 0.02));
        },
      });
    });

    // Alt bilgideki büyük yazı aşağıdan yükselir.
    const buyuk = $('.ftr__big span');
    if (buyuk) G.fromTo(buyuk, { yPercent: 45, autoAlpha: 0.2 }, { yPercent: 9, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    $$('details').forEach(el => el.addEventListener('toggle', () => setTimeout(() => ST.refresh(), 60)));
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => ST.refresh());
  };

  if (!reduce && buDosya && matchMedia('(min-width: 900px)').matches) {
    const yukle = ad => new Promise((ok, hata) => {
      const s = d.createElement('script');
      s.src = new URL(ad, buDosya).href; s.async = true; s.onload = ok; s.onerror = hata;
      d.head.appendChild(s);
    });
    const basla = () => Promise.all([yukle('gsap.min.js'), fine ? yukle('lenis.min.js') : null])
      .then(() => yukle('ScrollTrigger.min.js')).then(motion).catch(() => {});
    if (d.readyState === 'complete') setTimeout(basla, 120); else addEventListener('load', () => setTimeout(basla, 120), { once: true });
  }

  /* ---------- Windows olmayan cihaz (telefon, Mac): kurulum dosyasının nerede işe yarayacağını söyle */
  if (!/Windows/i.test(navigator.userAgent)) $$('[data-nonwin]').forEach(el => { el.hidden = false; });

  /* ---------- yıl */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
