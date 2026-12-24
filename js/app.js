/* Standalone Runtime Shim (unesco-atlas) — zero-backend, zero-login, localStorage-only via VibeRuntime */
window.__VIBE_STANDALONE__ = true;
window.__VIBE_APP_ID__ = "unesco-atlas";
if (typeof window.isLoggedIn !== 'function') window.isLoggedIn = function () { return false; };
if (typeof window.getCurrentUser !== 'function') window.getCurrentUser = function () { return null; };
if (typeof window.syncAppUserData !== 'function') window.syncAppUserData = async function () { return null; };
if (typeof window.saveAppUserData !== 'function') window.saveAppUserData = async function (aid, k, v) {
  return window.VibeRuntime ? window.VibeRuntime.storage.set(aid, k, v) : false;
};

let unescoMap = null;
// XSS Prevention: HTML escape utility
function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

        let allSites = [];
        let markers = [];

        function initMap() {
          unescoMap = L.map('unesco-map', {
            center: [38.5, 30],
            zoom: 4
          });

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19
          }).addTo(unescoMap);
        }

function isUnescoStandalone() {
  if (typeof window !== 'undefined' && window.__VIBE_STANDALONE__ === true) return true;
  if (typeof window !== 'undefined' && window.VibeRuntime && window.VibeRuntime.isStandalone === true) return true;
  try {
    const h = (window.location && window.location.hostname) || '';
    const p = (window.location && window.location.protocol) || '';
    return p === 'file:' || h.endsWith('.github.io');
  } catch (_) { return false; }
}

const LOCAL_UNESCO_SITES = [
  { id: 'site_gobeklitepe', name: 'Göbeklitepe', country: 'Türkiye (Şanlıurfa)', category: 'Kültürel', year: 2018, lat: 37.223, lon: 38.922, description: 'M.Ö. 9600 civarına tarihlenen, insanlık tarihinin bilinen en eski anıtsal tapınak kompleksi. Tarım öncesi avcı-toplayıcıların inanç dünyasını kökten değiştirdi.', image: 'https://images.unsplash.com/photo-1771692822834-1ae0564af77f?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_efes', name: 'Efes Antik Kenti (Ephesus)', country: 'Türkiye (İzmir)', category: 'Kültürel', year: 2015, lat: 37.940, lon: 27.341, description: 'Celsus Kütüphanesi, Antik Tiyatro ve Artemis Tapınağı ile Doğu Akdeniz’in en görkemli Roma metropollerinden biri.', image: 'https://images.unsplash.com/photo-1675373181258-681d11e0e4c5?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_kapadokya', name: 'Göreme Milli Parkı ve Kapadokya', country: 'Türkiye (Nevşehir)', category: 'Karma (Kültürel & Doğal)', year: 1985, lat: 38.643, lon: 34.829, description: 'Volkanik tüf erozyonunun oluşturduğu peri bacaları ve kayalara oyulmuş Bizans kiliseleri, freskleri ve yeraltı şehirleri.', image: 'https://images.unsplash.com/photo-1641128324972-af3212f0f6bd?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_pamukkale', name: 'Hierapolis - Pamukkale Travertenleri', country: 'Türkiye (Denizli)', category: 'Karma (Kültürel & Doğal)', year: 1988, lat: 37.925, lon: 29.121, description: 'Kalsiyum oksit içeren termal suların oluşturduğu bembeyaz basamaklı traverten terasları ve antik şifa kenti Hierapolis.', image: 'https://images.unsplash.com/photo-1720974613069-690834d3d08d?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_nemrut', name: 'Nemrut Dağı Heykelleri', country: 'Türkiye (Adıyaman)', category: 'Kültürel', year: 1987, lat: 37.980, lon: 38.740, description: 'Kommagene Kralı I. Antiochos’un tanrılara ve atalarına minnettarlık anıtı olarak 2150 metre zirveye diktirdiği devasa heykeller ve tümülüs.', image: 'https://images.unsplash.com/photo-1642667857358-aeb08be02e81?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_machu', name: 'Machu Picchu Tarihi Koruma Alanı', country: 'Peru', category: 'Karma (Kültürel & Doğal)', year: 1983, lat: -13.163, lon: -72.545, description: 'And Dağları’nın 2.430 metre zirvesinde bulutlar arasında yükselen 15. yüzyıl İnka medeniyeti mühendislik şaheseri.', image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_tajmahal', name: 'Tac Mahal (Taj Mahal)', country: 'Hindistan (Agra)', category: 'Kültürel', year: 1983, lat: 27.175, lon: 78.042, description: 'Babür İmparatoru Şah Cihan’ın eşi Mümtaz Mahal için beyaz mermerden inşa ettirdiği İslami mimarinin taç mücevheri.', image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_petra', name: 'Petra Antik Kenti', country: 'Ürdün', category: 'Kültürel', year: 1985, lat: 30.328, lon: 35.444, description: 'Kızıl kumtaşı kayalıklara oyulmuş El-Hazne (Hazine) tapınağı ve Nabati krallığının çöl su kanalları harikası.', image: 'https://images.unsplash.com/photo-1771692675339-12fa69ed0a59?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_colosseum', name: 'Roma Kolezyum ve Tarihi Merkez', country: 'İtalya (Roma)', category: 'Kültürel', year: 1980, lat: 41.890, lon: 12.492, description: 'Flavius Amfitiyatrosu: Gladyatör dövüşleri ve Roma İmparatorluğu’nun kudretini simgeleyen antik dünyanın en büyük amfitiyatrosu.', image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_giza', name: 'Gize Piramitleri ve Sfenks', country: 'Mısır', category: 'Kültürel', year: 1979, lat: 29.979, lon: 31.134, description: 'Büyük Keops Piramidi: Antik dünyanın yedi harikasından günümüze ulaşabilen tek anıt.', image: 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_acropolis', name: 'Atina Akropolisi (Parthenon)', country: 'Yunanistan', category: 'Kültürel', year: 1987, lat: 37.971, lon: 23.726, description: 'Klasik Yunan mimarisi ve felsefesinin zirve noktası; Tanrıça Athena’ya adanmış Parthenon tapınağı.', image: 'https://images.unsplash.com/photo-1555993539-1732b0258235?w=600&auto=format&fit=crop&q=80' },
  { id: 'site_stonehenge', name: 'Stonehenge Megalitleri', country: 'Birleşik Krallık', category: 'Kültürel', year: 1986, lat: 51.178, lon: -1.826, description: 'M.Ö. 3000 ile 2000 arasına tarihlenen, gün dönümü astronomik hizalamalarına sahip devasa megalitik taş çemberi.', image: 'https://images.unsplash.com/photo-1599833975787-5c143f373c30?w=600&auto=format&fit=crop&q=80' }
];

        async function loadSites() {
          try {
            if (isUnescoStandalone()) {
              allSites = LOCAL_UNESCO_SITES.slice();
              document.getElementById('unesco-count-badge').innerText = allSites.length;
              filterSites();
              return;
            }
            const res = await fetch('/api/unesco/sites');
            const data = await res.json();
            if (!data.success) throw new Error(data.error);

            allSites = data.sites || [];
            document.getElementById('unesco-count-badge').innerText = allSites.length;
            filterSites();
          } catch(err) {
            (window.showToast ? window.showToast('Miras alanları yüklenemedi: ' + err.message) : console.warn('Miras alanları yüklenemedi: ' + err.message));
          }
        }

        function filterSites() {
          const q = (document.getElementById('unesco-search').value || '').trim().toLowerCase();
          const cat = document.getElementById('unesco-category-select').value;

          const list = allSites.filter(s => {
            const matchQ = !q || s.name.toLowerCase().includes(q) || s.country.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
            const matchCat = cat === 'all' || s.category.includes(cat);
            return matchQ && matchCat;
          });

          renderGrid(list);
          renderMarkers(list);
        }

        function quickFilter(txt) {
          document.getElementById('unesco-search').value = txt;
          filterSites();
        }

        function renderGrid(list) {
          const grid = document.getElementById('sites-grid');
          if (list.length === 0) {
            window.vibeSetHTML(grid, '<div class="col-span-full py-12 text-center text-mistral-stone font-medium text-sm">Arama kriterlerine uygun miras alanı bulunamadı.</div>');
            return;
          }

          window.vibeSetHTML(grid, list.map(s => `
            <div data-vibe-onclick="focusSite|n:${Number(s.lat)}|n:${Number(s.lon)}" class="rounded-xl bg-white border border-mistral-hairline hover:border-mistral-orange/40 hover:shadow-md transition duration-200 overflow-hidden flex flex-col justify-between group cursor-pointer">
              <div>
                <div class="relative overflow-hidden aspect-video bg-mistral-cream">
                  <img src="${/^https?:\/\//i.test(String(s.image || '')) ? escapeHtml(s.image) : ''}" alt="${escapeHtml(s.name)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                  <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-bold bg-white/90 backdrop-blur text-mistral-ink border border-mistral-hairline shadow-2xs">
                    ${Number(s.year) || ''} Yılı
                  </span>
                </div>
                <div class="p-5">
                  <span class="text-[11px] font-semibold text-mistral-orange uppercase tracking-wider block mb-1">${escapeHtml(s.country)}</span>
                  <h3 class="text-xl font-bold font-editorial text-mistral-ink group-hover:text-mistral-orange transition mb-2">
                    ${escapeHtml(s.name)}
                  </h3>
                  <p class="text-xs text-mistral-slate line-clamp-3 leading-relaxed">
                    ${escapeHtml(s.description)}
                  </p>
                </div>
              </div>

              <div class="p-5 pt-0">
                <div class="pt-3 border-t border-mistral-hairline flex items-center justify-between text-xs font-semibold text-mistral-orange">
                  <span>Haritada Konumlan &rarr;</span>
                  <span class="px-2 py-0.5 rounded-full bg-mistral-cream border border-mistral-beige-deep text-[10px] text-mistral-ink font-normal">${escapeHtml(s.category)}</span>
                </div>
              </div>
            </div>
          `).join(''));
        }

        function renderMarkers(list) {
          markers.forEach(m => m.remove());
          markers = [];

          if (list.length > 0) {
            const group = [];
            list.forEach(s => {
              const customIcon = L.divIcon({
                html: '<div class="vibe-map-pin-24"><svg class="w-4 h-4 inline-block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="22" x2="21" y2="22"/><line x1="6" y1="18" x2="6" y2="11"/><line x1="10" y1="18" x2="10" y2="11"/><line x1="14" y1="18" x2="14" y2="11"/><line x1="18" y1="18" x2="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg></div>',
                className: 'unesco-marker',
                iconSize: [24, 24]
              });

              const m = L.marker([s.lat, s.lon], { icon: customIcon })
                .addTo(unescoMap)
                .bindPopup(`<strong>${escapeHtml(s.name)}</strong><br><span class="vibe-popup-sub">${escapeHtml(s.country)} (${Number(s.year) || ''})</span><br><p class="vibe-popup-desc">${escapeHtml(String(s.description || '').slice(0,100))}...</p>`);

              markers.push(m);
              group.push([s.lat, s.lon]);
            });

            if (group.length > 0) {
              unescoMap.fitBounds(group, { padding: [50, 50], maxZoom: 8 });
            }
          }
        }

        function focusSite(lat, lon) {
          if (unescoMap) {
            unescoMap.setView([lat, lon], 10, { animate: true });
            window.scrollTo({ top: 220, behavior: 'smooth' });
          }
        }

        document.addEventListener('DOMContentLoaded', () => {
          initMap();
          loadSites();
        });
window.focusSite = focusSite;
