/* ============================================================
   LUMIÈRE — Gallery JavaScript
   Features: filter by category, lightbox with nav + filters,
             grid/compact toggle, keyboard navigation
   ============================================================ */

(function () {
  'use strict';

  // ── DOM refs ──────────────────────────────────────────────
  const gallery      = document.getElementById('gallery');
  const allItems     = [...document.querySelectorAll('.gallery-item')];
  const filterBtns   = document.querySelectorAll('.filter-btn');
  const visibleCount = document.getElementById('visible-count');
  const noResults    = document.getElementById('no-results');

  const gridViewBtn  = document.getElementById('grid-view-btn');
  const listViewBtn  = document.getElementById('list-view-btn');

  const lightbox     = document.getElementById('lightbox');
  const lbBackdrop   = document.getElementById('lb-backdrop');
  const lbImg        = document.getElementById('lb-img');
  const lbTitle      = document.getElementById('lb-title');
  const lbMeta       = document.getElementById('lb-meta');
  const lbCounter    = document.getElementById('lb-counter');
  const lbClose      = document.getElementById('lb-close');
  const lbPrev       = document.getElementById('lb-prev');
  const lbNext       = document.getElementById('lb-next');
  const lfBtns       = document.querySelectorAll('.lf-btn');

  // ── State ─────────────────────────────────────────────────
  let activeFilter   = 'all';
  let visibleItems   = [...allItems];
  let currentIndex   = 0;       // index within visibleItems
  let lbOpen         = false;
  let currentFilter  = 'none';  // CSS filter string

  // ── Category Filter ───────────────────────────────────────
  function applyFilter(cat) {
    activeFilter = cat;

    allItems.forEach(item => {
      const match = cat === 'all' || item.dataset.category === cat;
      item.classList.toggle('hidden', !match);
    });

    visibleItems = allItems.filter(i => !i.classList.contains('hidden'));
    visibleCount.textContent = visibleItems.length;
    noResults.style.display  = visibleItems.length === 0 ? 'block' : 'none';

    filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === cat));
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  // ── View Toggle ───────────────────────────────────────────
  gridViewBtn.addEventListener('click', () => {
    gallery.classList.remove('compact');
    gridViewBtn.classList.add('active');
    listViewBtn.classList.remove('active');
  });

  listViewBtn.addEventListener('click', () => {
    gallery.classList.add('compact');
    listViewBtn.classList.add('active');
    gridViewBtn.classList.remove('active');
  });

  // ── Lightbox Open ─────────────────────────────────────────
  function openLightbox(item) {
    const idx = visibleItems.indexOf(item);
    if (idx === -1) return;
    currentIndex = idx;
    renderLightbox(false);

    lightbox.classList.add('open');
    lbBackdrop.classList.add('open');
    lbOpen = true;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lbBackdrop.classList.remove('open');
    lbOpen = false;
    document.body.style.overflow = '';
  }

  function renderLightbox(animate = true) {
    const item = visibleItems[currentIndex];
    if (!item) return;

    const imgEl = item.querySelector('img');
    const title = item.querySelector('.img-title').textContent;
    const cat   = item.querySelector('.img-cat').textContent;

    if (animate) {
      lbImg.classList.add('switching');
      setTimeout(() => {
        lbImg.src = imgEl.src;
        lbImg.alt = title;
        applyImgFilter(currentFilter);
        lbImg.classList.remove('switching');
      }, 280);
    } else {
      lbImg.src = imgEl.src;
      lbImg.alt = title;
      applyImgFilter(currentFilter);
    }

    lbTitle.textContent   = title;
    lbMeta.textContent    = cat;
    lbCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
  }

  function navigate(dir) {
    currentIndex = (currentIndex + dir + visibleItems.length) % visibleItems.length;
    renderLightbox(true);
  }

  // ── Open from any item ────────────────────────────────────
  allItems.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', e => { e.stopPropagation(); navigate(-1); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); navigate(1); });

  // ── Image CSS Filters ─────────────────────────────────────
  function applyImgFilter(filterVal) {
    currentFilter = filterVal;
    lbImg.style.filter = filterVal === 'none' ? '' : filterVal;
  }

  lfBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      lfBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyImgFilter(btn.dataset.filter);
    });
  });

  // ── Keyboard ──────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (!lbOpen) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowRight')  navigate(1);
    if (e.key === 'ArrowLeft')   navigate(-1);
  });

  // ── Touch / swipe ─────────────────────────────────────────
  let touchStartX = 0;

  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightbox.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) navigate(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ── Init count ────────────────────────────────────────────
  visibleCount.textContent = allItems.length;

})();
