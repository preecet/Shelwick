document.addEventListener('DOMContentLoaded', () => {
  // 1. Lightbox for tap-to-zoom images on mobile & desktop
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-cap');
  const lbClose = document.getElementById('lightbox-close');

  if (lb && lbImg) {
    document.querySelectorAll('[data-zoomable]').forEach(img => {
      img.addEventListener('click', () => {
        lbImg.src = img.getAttribute('data-fullsrc') || img.src;
        lbCap.textContent = img.alt || '';
        lb.classList.add('open');
      });
    });
    const closeLb = () => {
      lb.classList.remove('open');
      lbImg.src = '';
    };
    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLb();
    });
  }

  // 2. Interactive Touch & Mouse Before/After Wipe Sliders
  document.querySelectorAll('[data-compare]').forEach(wrap => {
    const afterLayer = wrap.querySelector('.compare-after');
    const divider = wrap.querySelector('.compare-divider');
    const handle = wrap.querySelector('.compare-handle');
    const rangeId = wrap.getAttribute('data-range');
    const rangeInput = rangeId ? document.getElementById(rangeId) : null;

    const setPct = (pct) => {
      const clamped = Math.max(2, Math.min(98, pct));
      afterLayer.style.clipPath = `inset(0 0 0 ${clamped}%)`;
      divider.style.left = `${clamped}%`;
      handle.style.left = `${clamped}%`;
      if (rangeInput) rangeInput.value = Math.round(clamped);
    };

    const updateFromClientX = (clientX) => {
      const rect = wrap.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPct(pct);
    };

    let dragging = false;
    wrap.addEventListener('pointerdown', (e) => {
      dragging = true;
      wrap.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    wrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    wrap.addEventListener('pointerup', () => { dragging = false; });
    wrap.addEventListener('pointercancel', () => { dragging = false; });

    if (rangeInput) {
      rangeInput.addEventListener('input', () => setPct(Number(rangeInput.value)));
    }
    setPct(45);
  });

  // 3. Timeline Filter Pills (register-1939.html)
  const filterBtns = document.querySelectorAll('[data-filter]');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-filter');
        document.querySelectorAll('.t-item').forEach(item => {
          const tags = item.getAttribute('data-tags') || '';
          item.style.display = (mode === 'all' || tags.includes(mode)) ? '' : 'none';
        });
      });
    });
  }

  // 4. 1933 Cricket Photo Annotated / Clean Toggle (cricket-1933.html)
  const photoToggleBtns = document.querySelectorAll('[data-photo-view]');
  const cricketImg = document.getElementById('cricket-hero-img');
  if (photoToggleBtns.length && cricketImg) {
    photoToggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        photoToggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const src = btn.getAttribute('data-src');
        cricketImg.src = src;
        cricketImg.setAttribute('data-fullsrc', src);
      });
    });
  }

  // 5. Interactive Leaflet Map (index.html)
  const mapEl = document.getElementById('hereford-shelwick-map');
  if (mapEl && typeof L !== 'undefined') {
    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    });
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Imagery &copy; Esri'
    });

    const map = L.map(mapEl, {
      center: [52.071, -2.703],
      zoom: 13,
      layers: [osm],
      scrollWheelZoom: false
    });

    L.control.layers({ 'Modern Street Map': osm, 'Satellite Aerial View': sat }, null, {
      position: 'topright',
      collapsed: false
    }).addTo(map);

    const makeDot = (color, size = 16) => L.divIcon({
      className: 'custom-pin',
      html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.45);"></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });

    const mPreece137 = L.marker([52.08272, -2.68665], { icon: makeDot('#b91c1c', 20) }).addTo(map)
      .bindPopup('<strong>Schedule 137: Edward H. Preece Family</strong><br>Eastern Shelwick Green cottage cluster (middle plot: <em>Whitehouse Cottage</em>, HR1 3AW)<br><code>SO 53044 42930</code> &middot; 1933 Cricket Green immediately outside.');

    const mPreece144 = L.marker([52.08450, -2.69429], { icon: makeDot('#6d28d9', 18) }).addTo(map)
      .bindPopup('<strong>Schedule 144: Edward &amp; Maud G. Preece</strong><br>Adjoining tenement at <em>The Oaklands</em>, Shelwick (HR1 3AL)<br><code>SO 52522 43132</code> (RCHME Monument #10)');

    const landmarks = [
      { pos: [52.0543, -2.7160], col: '#1e293b', html: '<strong>Hereford Cathedral &amp; City Centre</strong><br>2.4 miles (3.9 km) SSW of Shelwick Green.' },
      { pos: [52.0572, -2.7285], col: '#15803d', html: '<strong>Hereford Cider Works (Bulmer&rsquo;s, Ryelands)</strong><br>Likely workplace of Harry Preece (age 17), Cider Factory Clerk.' },
      { pos: [52.0615, -2.7080], col: '#334155', html: '<strong>Hereford Railway Station</strong><br>GWR / Welsh Marches railway hub.' },
      { pos: [52.0754, -2.7168], col: '#1d4ed8', html: '<strong>St Bartholomew&rsquo;s Church, Holmer</strong><br>Historic parish church for Holmer &amp; Shelwick.' },
      { pos: [52.0706, -2.6974], col: '#0f766e', html: '<strong>Coldwells Rd / Former Rose Garden Inn</strong><br>Page 11 approach route heading north (Sched. 123).' },
      { pos: [52.08305, -2.69055], col: '#0f766e', html: '<strong>Shelwick House Farm (Sched. 129, Page 11)</strong><br>First property upon turning into Shelwick Green lane.' },
      { pos: [52.08335, -2.68971], col: '#1d4ed8', html: '<strong>Fairleigh (Sched. 133, Top of Page 12)</strong><br><code>SO 52835 43002</code>' },
      { pos: [52.08349, -2.68806], col: '#15803d', html: '<strong>Green Farm (Sched. 135)</strong><br><code>SO 52948 43016</code> &middot; Just west of the Preece cottage cluster.' },
      { pos: [52.08371, -2.69104], col: '#1d4ed8', html: '<strong>Court Farm / Shelwick Court (Sched. 139)</strong><br><code>SO 52744 43043</code> &middot; Farmed by Alfred &amp; John Lloyd Orgee.' },
      { pos: [52.08279, -2.69249], col: '#1d4ed8', html: '<strong>Bridge Villa / Bridge House (Sched. 140)</strong><br><code>SO 52644 42941</code> &middot; Beside the railway bridge.' },
      { pos: [52.08365, -2.69302], col: '#1d4ed8', html: '<strong>Merton Bungalow (Sched. 141)</strong><br><code>SO 52608 43037</code>' },
      { pos: [52.08413, -2.69506], col: '#1d4ed8', html: '<strong>&lsquo;Wyoming&rsquo; (Sched. 142)</strong><br><code>SO 52469 43092</code>' }
    ];
    landmarks.forEach(l => L.marker(l.pos, { icon: makeDot(l.col, 13) }).addTo(map).bindPopup(l.html));

    // Walking route polyline (Page 11 entry -> Page 12)
    const routeCoords = [
      [52.08188, -2.69231],
      [52.08305, -2.69055],
      [52.08353, -2.69035],
      [52.08335, -2.68971],
      [52.08344, -2.68905],
      [52.08349, -2.68806],
      [52.08272, -2.68665],
      [52.08371, -2.69104],
      [52.08279, -2.69249],
      [52.08365, -2.69302],
      [52.08413, -2.69506],
      [52.08450, -2.69429]
    ];
    L.polyline(routeCoords, { color: '#1d4ed8', weight: 3, dashArray: '6,6', opacity: 0.8 }).addTo(map);

    // Quick-jump preset buttons for easy 1-tap phone navigation
    document.querySelectorAll('[data-map-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-map-jump]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.getAttribute('data-map-jump');
        if (target === 'overview') {
          map.flyTo([52.070, -2.704], 13, { duration: 0.8 });
        } else if (target === 'preece137') {
          map.flyTo([52.08285, -2.6868], 17, { duration: 0.8 });
          setTimeout(() => mPreece137.openPopup(), 850);
        } else if (target === 'preece144') {
          map.flyTo([52.0844, -2.6944], 17, { duration: 0.8 });
          setTimeout(() => mPreece144.openPopup(), 850);
        } else if (target === 'route') {
          map.flyTo([52.0835, -2.6906], 15, { duration: 0.8 });
        }
      });
    });
  }
});
