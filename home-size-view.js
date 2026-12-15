/* SCOPE: viewport-loaded residential parcel points, 2026 Florida assessment roll. */
(() => {
  'use strict';
  const ROOT = 'data/home-size-2026';
  const MIN_ZOOM = 14;
  const MIN_SQFT = 1200;
  const SQFT_STEP = 300;
  const COLORS = [[220,38,38],[249,115,22],[250,204,21],[34,197,94],[37,99,235],[67,56,202],[168,85,247]];
  const rgb = components => `rgb(${components.join(',')})`;

  function colorForSize(sqft) {
    const step = Math.min(COLORS.length - 1, Math.max(0, (sqft - MIN_SQFT) / SQFT_STEP));
    const index = Math.floor(step);
    if (index === COLORS.length - 1) return rgb(COLORS[index]);
    return rgb(COLORS[index].map((channel, i) =>
      Math.round(channel + (COLORS[index + 1][i] - channel) * (step - index))));
  }

  window.scopeHomeSizeLegendHtml = () =>
    '<b>Home Size</b><div class="legend-subtitle">Living area (sqft)</div>' +
    COLORS.map((_, index) => {
      const sqft = MIN_SQFT + index * SQFT_STEP;
      const size = sqft.toLocaleString('en-US');
      const label = index === 0 ? `${size} or less` : index === COLORS.length - 1 ? `${size}+` : size;
      return `<div class="legend-row"><i class="legend-swatch home-size-legend-swatch" aria-hidden="true" style="background:${colorForSize(sqft)}"></i><span>${label}</span></div>`;
    }).join('') + '<small>Colors blend between sizes</small>';

  function fullAddressForHome(row) {
    const [, , , , , address, city, zip] = row;
    const locality = [city, String(zip || '').replace(/\.0$/, '')].filter(Boolean).join(' ');
    return [address, locality].filter(Boolean).join(', ');
  }

  function popupForHome(row, dot) {
    const [lat, lon, sqft, year] = row;
    const address = fullAddressForHome(row);
    const card = document.createElement('div');
    for (const [label, value] of [
      ['Address', address || 'Not available'],
      ['Square Footage', `${sqft.toLocaleString('en-US')} sqft`],
      ['Year Built', year || 'Not available']
    ]) {
      const element = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = `${label}: `;
      element.append(heading, String(value));
      card.append(element);
    }
    const actions = document.createElement('div');
    actions.className = 'address-copy-actions home-size-popup-actions';
    const feedback = document.createElement('div');
    feedback.className = 'address-copy-status';
    feedback.setAttribute('role', 'status');

    function addAction(label, run) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'address-copy-btn';
      button.textContent = label;
      button.addEventListener('click', event => {
        L.DomEvent.stop(event);
        return run(button);
      });
      actions.append(button);
      return button;
    }
    function addCopy(label, value) {
      const button = addAction(label, async button => {
        button.disabled = true;
        try {
          await copyTextToClipboard(value);
          feedback.textContent = label === 'Copy Address' ? 'Address copied.' : 'Coordinates copied.';
        } catch (error) {
          feedback.textContent = 'Could not copy to clipboard. Try again.';
        } finally {
          button.disabled = false;
        }
      });
      if (!value) button.disabled = true;
    }
    addAction('Directions to', () => {
      startDirectionsFrom(dot.getLatLng(), address || 'Residential parcel');
      dot.closePopup();
    });
    addCopy('Copy Address', row[5] ? address : '');
    addCopy('Copy Coordinates', `${lat.toFixed(6)}, ${lon.toFixed(6)}`);
    card.append(actions, feedback);
    return card;
  }

  window.initializeScopeHomeSize = map => {
    const toggle = document.getElementById('toggleHomeSize');
    if (!toggle || !map) return false;
    const details = document.getElementById('homeSizeDetails');
    const mobile = document.getElementById('includeHomeSizeMobile');
    const status = document.getElementById('homeSizeStatus');
    if (!details || !mobile || !status) return false;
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
              const [lat, lon, sqft, , isMobile] = row;
              if ((isMobile && !mobile.checked) || !bounds.contains([lat, lon])) continue;
              const dot = L.circleMarker([lat, lon], {
                renderer, radius: map.getZoom() >= 17 ? 5 : 4, bubblingMouseEvents: false,
                color: '#172033', weight: 0.8, fillColor: colorForSize(sqft), fillOpacity: 0.92
              });
              dot.bindPopup(() => popupForHome(row, dot), { autoPan: false, maxWidth: 285 });
              dot.on('click', event => {
                if (!map.getContainer().classList.contains('atlas-directions-active')) return;
                if (event.originalEvent) L.DomEvent.stop(event.originalEvent);
                dot.closePopup();
                handleDirectionsDestination(dot.getLatLng(), fullAddressForHome(row) || 'Residential parcel');
              });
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
    return true;
  };
})();
