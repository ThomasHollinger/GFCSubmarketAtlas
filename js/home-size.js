/* SCOPE: viewport-loaded residential parcel points, 2026 Florida assessment roll. */
(() => {
  'use strict';
  const ROOT = 'data/home-size-2026';
  const MIN_ZOOM = 14;
  const COLORS = [[220,38,38],[249,115,22],[250,204,21],[34,197,94],[37,99,235],[67,56,202],[168,85,247]];
  const rgb = components => `rgb(${components.join(',')})`;

  function colorForSize(sqft) {
    const step = Math.min(6, Math.max(0, (sqft - 1200) / 300));
    const index = Math.floor(step);
    if (index === 6) return rgb(COLORS[6]);
    return rgb(COLORS[index].map((channel, i) =>
      Math.round(channel + (COLORS[index + 1][i] - channel) * (step - index))));
  }

  function popupForHome(row, market) {
    const [, , sqft, year, mobile, address, city, zip] = row;
    const card = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = address || 'Residential parcel';
    card.append(title);
    for (const line of [
      [city, String(zip || '').replace(/\.0$/, '')].filter(Boolean).join(' '),
      `Assessor-Reported Living Area: ${sqft.toLocaleString('en-US')} sq. ft.`,
      `Year built: ${year}`,
      mobile ? 'Mobile home' : 'Single-family assessor classification',
      market,
      '2026 Florida assessment roll • parcel center'
    ]) {
      if (!line) continue;
      const element = document.createElement('div');
      element.textContent = line;
      card.append(element);
    }
    return card;
  }

  window.initializeScopeHomeSize = map => {
    const toggle = document.getElementById('toggleHomeSize');
    if (!toggle || !map) return;
    const details = document.getElementById('homeSizeDetails');
    const mobile = document.getElementById('includeHomeSizeMobile');
    const status = document.getElementById('homeSizeStatus');
    document.getElementById('homeSizeGradient').style.background =
      `linear-gradient(to right, ${COLORS.map(rgb).join(',')})`;
    map.createPane('scopeHomeSizePane').style.zIndex = 425;
    const renderer = L.canvas({ pane: 'scopeHomeSizePane' });
    const circles = L.layerGroup();
    const tiles = new Map();
    let manifestRequest, activeRequest, timer, version = 0;

    async function readJson(file, signal) {
      const response = await fetch(`${ROOT}/${file}.json`, { signal });
      if (!response.ok) throw new Error(`Home Size data: HTTP ${response.status}`);
      return response.json();
    }

    function manifest() {
      if (!manifestRequest) {
        manifestRequest = readJson('index').catch(error => {
          manifestRequest = null;
          throw error;
        });
      }
      return manifestRequest;
    }

    function gridKeys(bounds, index) {
      const loX = Math.max(index.extent[0], Math.floor(bounds.getWest() * index.factor));
      const hiX = Math.min(index.extent[2], Math.floor(bounds.getEast() * index.factor));
      const loY = Math.max(index.extent[1], Math.floor(bounds.getSouth() * index.factor));
      const hiY = Math.min(index.extent[3], Math.floor(bounds.getNorth() * index.factor));
      const keys = [];
      for (let x = loX; x <= hiX; x++) {
        for (let y = loY; y <= hiY; y++) {
          const key = `${x}_${y}`;
          if (Object.hasOwn(index.tiles, key)) keys.push(key);
        }
      }
      return keys;
    }

    async function loadTile(key, signal) {
      if (tiles.has(key)) {
        const tile = tiles.get(key);
        tiles.delete(key);
        tiles.set(key, tile);
        return tile;
      }
      const tile = await readJson(key, signal);
      tiles.set(key, tile);
      if (tiles.size > 100) tiles.delete(tiles.keys().next().value);
      return tile;
    }

    function refresh() {
      clearTimeout(timer);
      activeRequest?.abort();
      const job = ++version;
      details.hidden = !toggle.checked;
      if (!toggle.checked || map.getZoom() < MIN_ZOOM) {
        circles.clearLayers();
        map.removeLayer(circles);
        map.removeLayer(renderer);
        status.textContent = toggle.checked ? 'Zoom in to see individual homes.' : '';
        return;
      }
      const controller = new AbortController();
      activeRequest = controller;
      timer = setTimeout(async () => {
        const bounds = map.getBounds();
        try {
          status.textContent = 'Loading homes…';
          const index = await manifest();
          if (job !== version) return;
          const results = await Promise.allSettled(gridKeys(bounds, index).map(key => loadTile(key, controller.signal)));
          if (job !== version) return;
          circles.clearLayers();
          if (!map.hasLayer(circles)) circles.addTo(map);
          let count = 0, failed = 0;
          for (const result of results) {
            if (result.status !== 'fulfilled') { failed++; continue; }
            for (const row of result.value) {
              const [lat, lon, sqft, , isMobile, , , , marketId] = row;
              if ((isMobile && !mobile.checked) || !bounds.contains([lat, lon])) continue;
              const dot = L.circleMarker([lat, lon], {
                renderer, radius: map.getZoom() >= 17 ? 5 : 4,
                color: '#172033', weight: 0.8, fillColor: colorForSize(sqft), fillOpacity: 0.92
              });
              dot.bindPopup(() => popupForHome(row, index.markets[marketId] || 'Florida'), { autoPan: false });
              circles.addLayer(dot);
              count++;
            }
          }
          status.textContent = failed
            ? `${count.toLocaleString()} shown • some data unavailable`
            : count ? `${count.toLocaleString()} homes in view` : 'No matching Florida homes in view.';
        } catch (error) {
          if (job !== version) return;
          circles.clearLayers();
          status.textContent = 'Data unavailable. Toggle off and on to retry.';
          console.warn('Home Size layer unavailable', error);
        }
      }, 130);
    }
    toggle.addEventListener('change', refresh);
    mobile.addEventListener('change', refresh);
    map.on('moveend', () => { if (toggle.checked) refresh(); });
    refresh();
  };
})();
