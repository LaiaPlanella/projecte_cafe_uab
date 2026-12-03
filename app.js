// ===== CONFIGURACIÓ =====
const FACTOR_DEFAULT = 1.1;        // kg CO2e evitats per kg de marro
const META_KG = 400;               // meta del pilot
const COMPOST_RATIO = 150 / 400;   // 150 kg de compost per 400 kg de marro
const DEADLINE = "2027-06-30";     // final de la competició

const TIERS = [
  { kg: 50,  txt: "Cafè gratis amb 50 kg col·lectius de la teva facultat" },
  { kg: 150, txt: "-10% a la cafeteria en arribar a 150 kg" },
  { kg: 300, txt: "-20% a la cafeteria i accés al taller del CircuLab en arribar a 300 kg" }
];

const CAFES = [
  { name: "Bar restaurant del Rectorat", fac: "Rectorat", user: "rectorat", lat: 41.5036334, lng: 2.100878, seed: 62 },
  { name: "Restaurant Plaça Cívica", fac: "Plaça Cívica", user: "placa", lat: 41.5021421, lng: 2.1038536, seed: 71 },
  { name: "Cafeteria de Medicina", fac: "Medicina", user: "medicina", lat: 41.4985628, lng: 2.1055764, seed: 48 },
  { name: "Bar restaurant Lletres i Psicologia", fac: "Lletres i Psicologia", user: "lletres", lat: 41.502949, lng: 2.107564, seed: 55 },
  { name: "Cafeteria de Ciències Socials", fac: "Ciències Socials", user: "socials", lat: 41.5014252, lng: 2.1058174, seed: 44 },
  { name: "Bar restaurant Ciències i Biociències", fac: "Ciències i Biociències", user: "biociencies", lat: 41.5000718, lng: 2.1080558, seed: 60 },
  { name: "Bar autoservei de Veterinària", fac: "Veterinària", user: "veterinaria", lat: 41.5040335, lng: 2.0943498, seed: 33 },
  { name: "Cafeteria Escola d'Enginyeria", fac: "Enginyeria", user: "enginyeria", lat: 41.5002403, lng: 2.1121129, seed: 41 },
  { name: "Cafeteria Ciències de la Comunicació", fac: "Comunicació", user: "comunicacio", lat: 41.499889, lng: 2.1039418, seed: 29 },
  { name: "Cafeteria del campus de Sabadell", fac: "Campus Sabadell", user: "sabadell", lat: 41.546912, lng: 2.1192972, seed: 18 }
];

// Usuaris especials (Administració i Usuari Estudiant)
const SPECIAL_USERS = [
  { user: "admin", pass: "admin123", role: "admin", label: "Administració (Equip Gestor)" },
  { user: "estudiant", pass: "uab123", role: "user", label: "Estudiant UAB" }
];

// ========================
const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString("ca-ES", { maximumFractionDigits: 1 });
const fdate = s => new Date(s + "T12:00:00").toLocaleDateString("ca-ES", { day: "numeric", month: "short", year: "numeric" });
const KEY_ENTRIES = "cafe_entrades_v2";
const KEY_VISITS = "cafe_visites_v1";

// Dades inicials simulades
function seedEntries() {
  const dates = ["2026-11-02", "2026-11-09", "2026-11-16"], parts = [0.3, 0.3, 0.4], out = [];
  let idCounter = 1;
  CAFES.forEach(c => dates.forEach((d, i) => out.push({
    id: idCounter++,
    date: d,
    fac: c.fac,
    kg: Math.round(c.seed * parts[i] * 10) / 10,
    notes: "Recollida setmanal regular"
  })));
  return out;
}

let entries;
try { entries = JSON.parse(localStorage.getItem(KEY_ENTRIES)); } catch (e) { entries = null; }
if (!Array.isArray(entries)) entries = seedEntries();

let visits;
try { visits = JSON.parse(localStorage.getItem(KEY_VISITS)); } catch (e) { visits = null; }
if (!Array.isArray(visits)) {
  visits = [
    { nom: "Marc Vila", email: "marc.vila@autonoma.cat", data: "2026-12-10", persones: 4 }
  ];
}

const saveEntries = () => { try { localStorage.setItem(KEY_ENTRIES, JSON.stringify(entries)); } catch (e) {} };
const saveVisits = () => { try { localStorage.setItem(KEY_VISITS, JSON.stringify(visits)); } catch (e) {} };
const facKg = f => entries.filter(e => e.fac === f).reduce((s, e) => s + e.kg, 0);

// ===== GESTIÓ DE SESSIÓ I PANTALLES =====
let currentUser = null; // { role: 'user' | 'cafe' | 'admin', label: string, fac?: string }
let mapInstance = null;

function switchView(viewName) {
  // Comprovació de permisos abans de mostrar una pantalla
  if (viewName === "cafe" && currentUser?.role !== "cafe") return;
  if (viewName === "admin" && currentUser?.role !== "admin") return;

  ["public", "cafe", "admin"].forEach(v => {
    $(`view-${v}`).hidden = (v !== viewName);
  });

  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === viewName);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });

  // Leaflet necessita recalcular la mida si el mapa estava ocult
  if (viewName === "public" && mapInstance) {
    setTimeout(() => mapInstance.invalidateSize(), 100);
  }
}

function updateAuthUI() {
  const isLogged = !!currentUser;
  $("btn-open-login").hidden = isLogged;
  $("btn-logout").hidden = !isLogged;
  $("user-badge").hidden = !isLogged;
  $("hero-login-cta").hidden = isLogged;

  // Mostrar o amagar pestanyes segons el rol
  $("tab-cafe").hidden = currentUser?.role !== "cafe";
  $("tab-admin").hidden = currentUser?.role !== "admin";

  if (isLogged) {
    $("user-badge").textContent = `👤 ${currentUser.label}`;
    // Redirigir automàticament a la pantalla corresponent al rol
    if (currentUser.role === "cafe") {
      $("cafe-title").textContent = currentUser.fac;
      $("e-date").value = new Date().toISOString().slice(0, 10);
      switchView("cafe");
    } else if (currentUser.role === "admin") {
      switchView("admin");
    } else {
      switchView("public");
    }
  } else {
    switchView("public");
  }
  render();
}

// Esdevediments de navegació i modal
document.querySelectorAll("[data-view]").forEach(el => {
  el.addEventListener("click", e => {
    e.preventDefault();
    switchView(el.dataset.view);
  });
});

$("btn-open-login").addEventListener("click", () => { $("login-modal").hidden = false; $("u").focus(); });
$("hero-login-cta").addEventListener("click", () => { $("login-modal").hidden = false; $("u").focus(); });
$("btn-close-login").addEventListener("click", () => { $("login-modal").hidden = true; });
$("login-modal").addEventListener("click", e => { if (e.target === $("login-modal")) $("login-modal").hidden = true; });

$("btn-logout").addEventListener("click", () => {
  currentUser = null;
  $("entry-msg").textContent = "";
  updateAuthUI();
});

// Omplir llista de credencials de prova
$("creds").innerHTML = [
  `<li><strong>Administració:</strong> <code>admin</code> / <code>admin123</code></li>`,
  `<li><strong>Usuari general:</strong> <code>estudiant</code> / <code>uab123</code></li>`,
  ...CAFES.map(c => `<li><strong>Cafeteria ${c.fac}:</strong> <code>${c.user}</code> / <code>${c.user}123</code></li>`)
].join("");

$("login-form").addEventListener("submit", e => {
  e.preventDefault();
  const u = $("u").value.trim().toLowerCase();
  const p = $("p").value;

  // 1. Comprovar usuaris especials (Admin / Estudiant)
  const special = SPECIAL_USERS.find(x => x.user === u && x.pass === p);
  if (special) {
    currentUser = { role: special.role, label: special.label };
  } else {
    // 2. Comprovar usuaris de cafeteria
    const cafe = CAFES.find(x => x.user === u && p === x.user + "123");
    if (cafe) {
      currentUser = { role: "cafe", label: cafe.fac, fac: cafe.fac };
    }
  }

  if (!currentUser) {
    $("login-msg").textContent = "Usuari o contrasenya incorrectes.";
    $("login-msg").className = "err";
    return;
  }

  $("login-msg").textContent = "";
  $("u").value = "";
  $("p").value = "";
  $("login-modal").hidden = true;
  updateAuthUI();
});

// ===== MAPA LEAFLET =====
const markers = [];
function popup(c) { return `<strong>${c.name}</strong><br>${c.fac}<br>${fmt(facKg(c.fac))} kg de marro`; }
if (window.L) {
  mapInstance = L.map("map").setView([41.5015, 2.1030], 15);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imatges © Esri" }).addTo(mapInstance);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 }).addTo(mapInstance);
  CAFES.forEach(c => markers.push([c, L.marker([c.lat, c.lng]).addTo(mapInstance).bindPopup(popup(c))]));
} else {
  $("map").textContent = "No s'ha pogut carregar el mapa. Comprova la connexió a Internet.";
}

// ===== RENDERITZAT DE DADES (TOTES LES PANTALLES) =====
$("factor").value = String(FACTOR_DEFAULT);
$("deadline").textContent = new Date(DEADLINE).toLocaleDateString("ca-ES", { day: "numeric", month: "long", year: "numeric" });
$("tiers").innerHTML = TIERS.map(t => `<li>${t.txt}</li>`).join("");
$("admin-hist-fac").innerHTML = `<option value="">Totes les facultats</option>` + CAFES.map(c => `<option>${c.fac}</option>`).join("");

function render() {
  // 1. KPIs i Rànquing (Pantalla Pública)
  const total = entries.reduce((s, e) => s + e.kg, 0);
  const f = parseFloat($("factor").value);
  const co2 = total * f;

  $("k-kg").textContent = fmt(total);
  $("k-co2").textContent = fmt(co2);
  $("k-compost").textContent = fmt(total * COMPOST_RATIO);
  $("k-meta").textContent = Math.round(total / META_KG * 100);
  $("meta-bar").style.width = Math.min(100, total / META_KG * 100) + "%";
  $("tones").textContent = `Això equival a ${fmt(co2 / 1000)} tones de CO₂e evitades. Cada tona de marro compostada en lloc d'abocada n'estalvia ${fmt(f)}.`;

  const rank = CAFES.map(c => [c.fac, facKg(c.fac)]).sort((a, b) => b[1] - a[1]);
  const max = rank[0]?.[1] || 1;

  $("ranking").innerHTML = rank.map(([n, v], i) =>
    `<li><span class="n">${i + 1}</span><span class="b"><i style="width:${v / max * 100}%"></i></span><span class="v">${fmt(v)} kg</span><span class="nm">${n}</span></li>`
  ).join("");

  const med = ["🥇", "🥈", "🥉"];
  $("podium").innerHTML = [1, 0, 2].filter(i => rank[i]).map(i =>
    `<div class="step p${i + 1}"><span class="medal">${med[i]}</span><strong>${rank[i][0]}</strong><span>${fmt(rank[i][1])} kg</span><div class="blk">${i + 1}</div></div>`
  ).join("");

  markers.forEach(([c, m]) => m.setPopupContent(popup(c)));

  // 2. Pantalla Cafeteria (si hi ha sessió iniciada com a cafeteria)
  if (currentUser?.role === "cafe") {
    const myFac = currentUser.fac;
    const myKg = facKg(myFac);
    const myPos = rank.findIndex(r => r[0] === myFac) + 1;
    $("cafe-total-kg").textContent = `${fmt(myKg)} kg`;
    $("cafe-rank-pos").textContent = `${myPos}a de ${CAFES.length}`;

    const myRows = entries.filter(e => e.fac === myFac).sort((a, b) => b.date.localeCompare(a.date));
    $("cafe-hist-table").innerHTML = "<tr><th>Data</th><th>Quantitat</th><th>Observacions</th></tr>" +
      (myRows.map(e => `<tr><td>${fdate(e.date)}</td><td><strong>${fmt(e.kg)} kg</strong></td><td>${e.notes || "-"}</td></tr>`).join("") ||
      "<tr><td colspan='3'>Encara no heu registrat cap recollida.</td></tr>");
  }

  // 3. Pantalla Administració (si hi ha sessió iniciada com a admin)
  if (currentUser?.role === "admin") {
    // Resum operatiu per cafeteria
    $("admin-summary-table").innerHTML = "<tr><th>Cafeteria / Centre</th><th>Usuari</th><th>Recollides</th><th>Total kg</th><th>Compost est.</th></tr>" +
      CAFES.map(c => {
        const count = entries.filter(e => e.fac === c.fac).length;
        const kg = facKg(c.fac);
        return `<tr><td><strong>${c.name}</strong> (${c.fac})</td><td><code>${c.user}</code></td><td>${count}</td><td>${fmt(kg)} kg</td><td>${fmt(kg * COMPOST_RATIO)} kg</td></tr>`;
      }).join("");

    // Històric complet amb botó d'eliminar
    const sel = $("admin-hist-fac").value;
    const allRows = entries.filter(e => !sel || e.fac === sel).sort((a, b) => b.date.localeCompare(a.date));
    $("admin-hist-table").innerHTML = "<tr><th>Data</th><th>Facultat</th><th>Quantitat</th><th>Notes</th><th>Acció</th></tr>" +
      (allRows.map(e => `<tr>
        <td>${fdate(e.date)}</td>
        <td>${e.fac}</td>
        <td><strong>${fmt(e.kg)} kg</strong></td>
        <td>${e.notes || "-"}</td>
        <td><button type="button" class="btn-del" data-del="${e.id}">Eliminar</button></td>
      </tr>`).join("") || "<tr><td colspan='5'>No hi ha registres.</td></tr>");

    // Taula de visites al CircuLab
    $("admin-visits-table").innerHTML = "<tr><th>Nom</th><th>Correu</th><th>Data sol·licitada</th><th>Persones</th></tr>" +
      (visits.map(v => `<tr><td>${v.nom}</td><td><a href="mailto:${v.email}">${v.email}</a></td><td>${fdate(v.data)}</td><td>${v.persones}</td></tr>`).join("") ||
      "<tr><td colspan='4'>Cap sol·licitud pendent.</td></tr>");
  }
}

$("factor").addEventListener("change", render);
$("admin-hist-fac").addEventListener("change", render);

// Formulari d'entrada de dades (Pantalla 2 - Cafeteria)
$("entry").addEventListener("submit", e => {
  e.preventDefault();
  const kg = parseFloat($("e-kg").value);
  if (currentUser?.role !== "cafe" || !(kg > 0)) return;

  entries.push({
    id: Date.now(),
    date: $("e-date").value,
    fac: currentUser.fac,
    kg: Math.round(kg * 10) / 10,
    notes: $("e-notes").value.trim()
  });

  saveEntries();
  render();
  $("e-kg").value = "";
  $("e-notes").value = "";
  $("entry-msg").textContent = `✅ Recollida de ${fmt(kg)} kg desada correctament per a ${currentUser.fac}.`;
});

// Accions d'Administració (Eliminar registre, Exportar CSV, Restablir)
$("admin-hist-table").addEventListener("click", e => {
  const id = Number(e.target.dataset.del);
  if (!id) return;
  entries = entries.filter(item => item.id !== id);
  saveEntries();
  render();
});

$("btn-export-csv").addEventListener("click", () => {
  const header = "Data,Facultat,Kg_Marro,Observacions\n";
  const csv = header + entries.map(e => `${e.date},"${e.fac}",${e.kg},"${(e.notes || "").replace(/"/g, '""')}"`).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `circular_cafe_uab_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
});

$("btn-reset-demo").addEventListener("click", () => {
  entries = seedEntries();
  saveEntries();
  render();
});

// Sol·licitud de visita al CircuLab (des de Pantalla 1 -> es desa per a Administració)
$("visit").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  visits.push({ nom: d.nom, email: d.email, data: d.data, persones: d.persones });
  saveVisits();
  e.target.reset();
  $("visit-msg").textContent = "✅ Sol·licitud enviada! L'equip d'administració la revisarà aviat.";
});

// Inicialització
updateAuthUI();