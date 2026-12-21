(function () {
  "use strict";

  const LS_CFG = "savaudio.config";
  const LS_HISTO = "savaudio.historique";
  const LS_SEQ = "savaudio.sequence";
  const LS_DRAFT = "savaudio.brouillon";
  const MAX_HISTO = 200;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const today = () => new Date().toISOString().slice(0, 10);

  // ---------------------------------------------------------------- config
  function loadConfig() {
    try {
      const c = JSON.parse(localStorage.getItem(LS_CFG));
      if (c && Array.isArray(c.centres) && Array.isArray(c.fournisseurs)) return c;
    } catch (e) { /* ignore */ }
    return clone(window.DEFAULT_CONFIG);
  }
  let CFG = loadConfig();
  function saveConfig() { localStorage.setItem(LS_CFG, JSON.stringify(CFG)); }

  const centreById = (id) => CFG.centres.find((c) => c.id === id) || CFG.centres[0];
  const fournById = (id) => CFG.fournisseurs.find((f) => f.id === id) || CFG.fournisseurs[0];

  // ---------------------------------------------------------------- tabs
  $$(".tab").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
  function showTab(name) {
    $$(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    $$(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + name));
    if (name === "historique") renderHisto();
    if (name === "parametres") renderConfig();
  }

  // ---------------------------------------------------------------- form building
  function fillSelects() {
    const cSel = $("#centre"), fSel = $("#fournisseur");
    const cv = cSel.value, fv = fSel.value;
    cSel.innerHTML = CFG.centres.map((c) => `<option value="${esc(c.id)}">${esc(c.nom)} (${esc(c.numero)})</option>`).join("");
    fSel.innerHTML = CFG.fournisseurs.map((f) => `<option value="${esc(f.id)}">${esc(f.nom)}</option>`).join("");
    if (cv && CFG.centres.some((c) => c.id === cv)) cSel.value = cv;
    if (fv && CFG.fournisseurs.some((f) => f.id === fv)) fSel.value = fv;
    const vv = $("#viergeFourn").value;
    $("#viergeFourn").innerHTML = `<option value="">Générique (tous fournisseurs)</option>` +
      CFG.fournisseurs.map((f) => `<option value="${esc(f.id)}">${esc(f.nom)}</option>`).join("");
    $("#viergeFourn").value = vv;
    $("#audiosList").innerHTML = (CFG.audioprothesistes || []).map((a) => `<option value="${esc(a)}">`).join("");
  }

  function buildTypes() {
    $("#typesDemande").innerHTML = window.TYPES_DEMANDE.map((t) =>
      `<label><input type="checkbox" name="type" value="${t.id}"> ${esc(t.label)}</label>`).join("");
    $("#notesRapides").innerHTML = window.NOTES_RAPIDES.map((n, k) =>
      `<button type="button" class="chip" data-note="${k}">+ ${esc(n)}</button>`).join("");
  }

  function aaBlock(i) {
    let grp = "";
    const causes = window.CAUSES_AA.map((c) => {
      const h = c.groupe && c.groupe !== grp ? `<div class="grp">${esc((grp = c.groupe))}</div>` : "";
      return h + `<label><input type="checkbox" data-cause="${c.id}"> ${esc(c.label)}</label>`;
    }).join("");
    return `<div class="item off" data-kind="aa" data-i="${i}">
      <div class="itemhead"><input type="checkbox" data-f="actif"> Aide auditive ${i + 1} <span class="badge" data-badge></span></div>
      <div class="grid4">
        <label>Côté<select data-f="cote"><option value="D">Droit</option><option value="G">Gauche</option></select></label>
        <label>Marque<select data-f="marque"></select></label>
        <label>Modèle<input data-f="modele"></label>
        <label>N° de série<input data-f="ns" class="mono"></label>
        <label>Date de vente<input type="date" data-f="dateVente"></label>
        <label>Fin de garantie<input type="date" data-f="finGarantie"></label>
        <label>Type d'énergie<select data-f="energie"><option value="">—</option><option>Rechargeable</option><option>Pile 10</option><option>Pile 312</option><option>Pile 13</option><option>Pile 675</option></select></label>
        <label>Accessoires joints<input data-f="joints" placeholder="ex. écouteur, dôme"></label>
      </div>
      <p class="req">Cause obligatoire : cocher au moins une case ou remplir « Autre ».</p><div class="causes">${causes}</div>
      <div class="grid2">
        <label>Autre cause<input data-f="causeAutre"></label>
        <label>Observations sur cet appareil<input data-f="obs"></label>
      </div>
    </div>`;
  }

  const causeBoxes = (list) => list.map((c) =>
    `<label><input type="checkbox" data-cause="${c.id}"> ${esc(c.label)}</label>`).join("");

  function accBlock(i) {
    return `<div class="item off" data-kind="acc" data-i="${i}">
      <div class="itemhead"><input type="checkbox" data-f="actif"> Accessoire ${i + 1}</div>
      <div class="grid2">
        <label>Désignation<input data-f="designation" placeholder="Chargeur, TV Connector, télécommande…"></label>
        <label>Marque<select data-f="marque"></select></label>
        <label>N° de série<input data-f="ns"></label>
        <label>Fin de garantie<input type="date" data-f="finGarantie"></label>
      </div>
      <p class="req">Cause obligatoire : cocher au moins une case ou remplir « Autre ».</p><div class="causes">${causeBoxes(window.CAUSES_ACC)}</div>
      <label>Autre cause / précisions<input data-f="motif"></label>
    </div>`;
  }

  function ecoBlock(i) {
    return `<div class="item off" data-kind="eco" data-i="${i}">
      <div class="itemhead"><input type="checkbox" data-f="actif"> Écouteur ${i + 1}</div>
      <div class="grid2">
        <label>Côté<select data-f="cote"><option value="D">Droit</option><option value="G">Gauche</option></select></label>
        <label>Référence / modèle<input data-f="ref"></label>
        <label>Puissance<select data-f="puissance"><option value="">—</option><option>S</option><option>M</option><option>P</option><option>HP</option><option>UP</option></select></label>
        <label>Longueur<select data-f="longueur"><option value="">—</option><option>0</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label>
        <label>N° de série<input data-f="ns"></label>
      </div>
      <p class="req">Cause obligatoire : cocher au moins une case ou remplir « Autre ».</p><div class="causes">${causeBoxes(window.CAUSES_ECO)}</div>
      <label>Autre cause / précisions<input data-f="motif"></label>
    </div>`;
  }

  function embBlock(i) {
    const motifs = window.MOTIFS_EMBOUT.map((m, k) =>
      `<label><input type="checkbox" data-motif="${k}"> ${esc(m)}</label>`).join("");
    return `<div class="item off" data-kind="emb" data-i="${i}">
      <div class="itemhead"><input type="checkbox" data-f="actif"> Embout ${i + 1}</div>
      <div class="grid4">
        <label>Côté<select data-f="cote"><option value="D">Droit</option><option value="G">Gauche</option></select></label>
        <label>Type<input data-f="type" placeholder="Coque, micro-embout, canule…"></label>
        <label>Matériau<input data-f="materiau" placeholder="Acrylique, silicone…"></label>
        <label>Évent<input data-f="event" placeholder="ex. 1 mm"></label>
      </div>
      <p class="req">Cause obligatoire : cocher au moins une case ou remplir « Autre ».</p><div class="causes">${motifs}</div>
      <label>Autre / observations<input data-f="obs"></label>
    </div>`;
  }

  function buildItems() {
    $("#aaList").innerHTML = [0, 1].map(aaBlock).join("");
    $("#accList").innerHTML = [0, 1].map(accBlock).join("");
    $("#ecoList").innerHTML = [0, 1].map(ecoBlock).join("");
    $("#embList").innerHTML = [0, 1].map(embBlock).join("");
    // Par défaut : AA 1 côté D, AA 2 côté G
    $$('[data-kind="aa"]')[1].querySelector('[data-f="cote"]').value = "G";
    $$('[data-kind="eco"]')[1].querySelector('[data-f="cote"]').value = "G";
    $$('[data-kind="emb"]')[1].querySelector('[data-f="cote"]').value = "G";
  }

  function fillMarques() {
    const f = fournById($("#fournisseur").value);
    const opts = `<option value=""></option>` + (f.marques || []).map((m) => `<option>${esc(m)}</option>`).join("");
    $$('[data-kind="aa"] [data-f="marque"], [data-kind="acc"] [data-f="marque"]').forEach((s) => {
      const v = s.value;
      s.innerHTML = opts;
      if (v && !(f.marques || []).includes(v)) s.insertAdjacentHTML("beforeend", `<option>${esc(v)}</option>`);
      s.value = v || ((f.marques || []).length === 1 ? f.marques[0] : "");
    });
  }

  function updateInfo() {
    const c = centreById($("#centre").value), f = fournById($("#fournisseur").value);
    const code = (c.codesClients || {})[f.id];
    const el = $("#infoCodes");
    el.classList.toggle("warn", !code);
    el.innerHTML = `N° centre : <b>${esc(c.numero) || "—"}</b><br>Code client ${esc(f.nom)} : <b>${code ? esc(code) : "non renseigné (Paramètres)"}</b>`;
  }

  // ---------------------------------------------------------------- warranty
  function addYears(iso, n) {
    if (!iso) return "";
    const d = new Date(iso + "T00:00:00");
    d.setFullYear(d.getFullYear() + Number(n || 0));
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  function refreshBadges() {
    const ref = $("#dateEnvoi").value || today();
    $$('[data-kind="aa"]').forEach((el) => {
      const fin = el.querySelector('[data-f="finGarantie"]').value;
      const b = el.querySelector("[data-badge]");
      if (!fin) { b.textContent = ""; b.className = "badge"; return; }
      const ok = fin >= ref;
      b.textContent = ok ? "Sous garantie" : "Hors garantie";
      b.className = "badge " + (ok ? "ok" : "ko");
    });
  }

  // ---------------------------------------------------------------- events
  function wireForm() {
    $("#fournisseur").addEventListener("change", () => { fillMarques(); updateInfo(); saveDraft(); });
    $("#centre").addEventListener("change", () => { updateInfo(); saveDraft(); });
    $("#dateEnvoi").addEventListener("change", refreshBadges);
    $("#typesDemande").addEventListener("change", toggleExigence);
    $("#exigence").addEventListener("input", () => {
      if ($("#exigence").value.trim()) $('[name="type"][value="exigence"]').checked = true;
    });
    $("#notesRapides").addEventListener("click", (e) => {
      const k = e.target.dataset.note; if (k == null) return;
      const ta = $("#remarques"), n = window.NOTES_RAPIDES[Number(k)];
      if (ta.value.includes(n)) return;
      ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + n;
      saveDraft();
    });

    $("#bonForm").addEventListener("change", (e) => {
      const t = e.target;
      const item = t.closest(".item");
      if (item && t.dataset.f === "actif") item.classList.toggle("off", !t.checked);
      if (item && item.dataset.kind === "aa" && t.dataset.f === "dateVente") {
        const fin = item.querySelector('[data-f="finGarantie"]');
        if (t.value) fin.value = addYears(t.value, fournById($("#fournisseur").value).garantieAns);
      }
      // Saisie d'un champ => active automatiquement le bloc
      const filled = (t.dataset.f && t.dataset.f !== "actif" && t.value && t.dataset.f !== "cote") || ((t.dataset.cause || t.dataset.motif) && t.checked);
      if (item && filled) {
        const a = item.querySelector('[data-f="actif"]');
        if (!a.checked) { a.checked = true; item.classList.remove("off"); }
      }
      if (item && item.classList.contains("missing")) {
        const kind = item.dataset.kind, i = Number(item.dataset.i);
        if (aUneCause(kind, collect()[kind][i])) item.classList.remove("missing");
      }
      refreshBadges();
      saveDraft();
    });
    $("#bonForm").addEventListener("input", debounce(saveDraft, 400));

    // Douchette : Entrée dans un champ ne soumet pas le formulaire
    $("#bonForm").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault();
    });

    $("#btnReset").addEventListener("click", () => {
      if (!confirm("Vider le formulaire ?")) return;
      resetForm();
    });

    $("#bonForm").addEventListener("submit", (e) => { e.preventDefault(); generate(); });

    $("#btnVierge").addEventListener("click", () => {
      const centre = centreById($("#centre").value);
      const fid = $("#viergeFourn").value, f = fid ? fournById(fid) : null;
      window.SavPdf.buildBlank({ centre, fournisseur: f, fournisseurs: CFG.fournisseurs, types: window.TYPES_DEMANDE,
        causes: window.CAUSES_AA, causesAcc: window.CAUSES_ACC, causesEco: window.CAUSES_ECO, motifsEmbout: window.MOTIFS_EMBOUT })
        .save(`SAV_bon_vierge${f ? "_" + f.nom.replace(/\s+/g, "") : ""}.pdf`);
    });
  }

  function toggleExigence() {
    const on = $('[name="type"][value="exigence"]').checked || !!$("#exigence").value.trim();
    $("#exigenceWrap").style.display = on ? "" : "none";
  }

  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

  // ---------------------------------------------------------------- collect / restore
  function collect() {
    const items = (kind) => $$(`[data-kind="${kind}"]`).map((el) => {
      const o = {};
      $$("[data-f]", el).forEach((f) => { o[f.dataset.f] = f.type === "checkbox" ? f.checked : f.value.trim(); });
      if (kind !== "emb") o.causes = $$("[data-cause]", el).filter((c) => c.checked).map((c) => c.dataset.cause);
      if (kind === "emb") o.motifs = $$("[data-motif]", el).filter((c) => c.checked).map((c) => Number(c.dataset.motif));
      return o;
    });
    return {
      centreId: $("#centre").value,
      fournisseurId: $("#fournisseur").value,
      audio: $("#audio").value.trim(),
      refPatient: $("#refPatient").value.trim(),
      dateEnvoi: $("#dateEnvoi").value,
      types: $$('[name="type"]').filter((c) => c.checked).map((c) => c.value),
      exigence: $("#exigence").value.trim(),
      remarques: $("#remarques").value.trim(),
      aa: items("aa"), acc: items("acc"), eco: items("eco"), emb: items("emb")
    };
  }

  function restore(d) {
    if (!d) return;
    if (d.centreId) $("#centre").value = d.centreId;
    if (d.fournisseurId) $("#fournisseur").value = d.fournisseurId;
    fillMarques();
    $("#audio").value = d.audio || "";
    $("#refPatient").value = d.refPatient || "";
    $("#dateEnvoi").value = d.dateEnvoi || today();
    $("#remarques").value = d.remarques || "";
    $("#exigence").value = d.exigence || "";
    toggleExigence();
    $$('[name="type"]').forEach((c) => (c.checked = (d.types || []).includes(c.value)));
    ["aa", "acc", "eco", "emb"].forEach((kind) => {
      $$(`[data-kind="${kind}"]`).forEach((el, i) => {
        const o = (d[kind] || [])[i] || {};
        $$("[data-f]", el).forEach((f) => {
          if (!(f.dataset.f in o)) return;
          if (f.type === "checkbox") f.checked = !!o[f.dataset.f];
          else {
            if (f.tagName === "SELECT" && o[f.dataset.f] && !$$("option", f).some((op) => op.value === o[f.dataset.f]))
              f.insertAdjacentHTML("beforeend", `<option>${esc(o[f.dataset.f])}</option>`);
            f.value = o[f.dataset.f];
          }
        });
        if (kind !== "emb") $$("[data-cause]", el).forEach((c) => (c.checked = (o.causes || []).includes(c.dataset.cause)));
        if (kind === "emb") $$("[data-motif]", el).forEach((c) => (c.checked = (o.motifs || []).includes(Number(c.dataset.motif))));
        el.classList.toggle("off", !o.actif);
      });
    });
    updateInfo();
    refreshBadges();
  }

  function saveDraft() { try { localStorage.setItem(LS_DRAFT, JSON.stringify(collect())); } catch (e) { /* ignore */ } }

  function resetForm() {
    const keep = { centreId: $("#centre").value, fournisseurId: $("#fournisseur").value, audio: $("#audio").value };
    $("#bonForm").reset();
    buildItems();
    restore({ ...keep, dateEnvoi: today() });
    localStorage.removeItem(LS_DRAFT);
    msg("#formMsg", "");
  }

  // ---------------------------------------------------------------- generate
  function nextNumero(centre, dateIso) {
    let seq = {};
    try { seq = JSON.parse(localStorage.getItem(LS_SEQ)) || {}; } catch (e) { /* ignore */ }
    const key = (centre.numero || "X") + "-" + dateIso.replace(/-/g, "");
    seq[key] = (seq[key] || 0) + 1;
    localStorage.setItem(LS_SEQ, JSON.stringify(seq));
    return key + "-" + String(seq[key]).padStart(2, "0");
  }

  // Règle : tout élément envoyé doit avoir au moins une cause (case cochée ou "autre motif" renseigné).
  const NOMS = { aa: "Aide auditive", acc: "Accessoire", eco: "Écouteur", emb: "Embout" };
  const aUneCause = (kind, x) => kind === "emb" ? ((x.motifs || []).length > 0 || !!x.obs)
    : kind === "aa" ? ((x.causes || []).length > 0 || !!x.causeAutre)
    : ((x.causes || []).length > 0 || !!x.motif);

  function validate(d) {
    const errs = [], sansCause = [];
    const actifs = [...d.aa, ...d.acc, ...d.eco, ...d.emb].filter((x) => x.actif);
    if (!actifs.length) errs.push("Aucun élément à envoyer.");
    d.aa.forEach((a, i) => { if (a.actif && !a.ns) errs.push(`Aide auditive ${i + 1} : n° de série manquant.`); });
    ["aa", "acc", "eco", "emb"].forEach((kind) => d[kind].forEach((x, i) => {
      if (x.actif && !aUneCause(kind, x)) { errs.push(`${NOMS[kind]} ${i + 1} : cause obligatoire.`); sansCause.push([kind, i]); }
    }));
    if (!d.types.length) errs.push("Type de demande non coché.");
    if (d.types.includes("exigence") && !d.exigence) errs.push("Exigence particulière : préciser laquelle.");
    // signalement visuel des blocs sans cause
    $$(".item.missing").forEach((el) => el.classList.remove("missing"));
    sansCause.forEach(([kind, i]) => $$(`[data-kind="${kind}"]`)[i].classList.add("missing"));
    const first = $(".item.missing");
    if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    return errs;
  }

  function generate() {
    const d = collect();
    const errs = validate(d);
    if (errs.length) { msg("#formMsg", errs.join(" "), "err"); return; }
    const centre = centreById(d.centreId), fourn = fournById(d.fournisseurId);
    d.numero = nextNumero(centre, d.dateEnvoi || today());
    try {
      const doc = window.SavPdf.build(d, { centre, fournisseur: fourn, causes: window.CAUSES_AA, causesAcc: window.CAUSES_ACC, causesEco: window.CAUSES_ECO, types: window.TYPES_DEMANDE, motifsEmbout: window.MOTIFS_EMBOUT });
      const fname = `SAV_${fourn.nom.replace(/\s+/g, "")}_${d.numero}.pdf`;
      doc.save(fname);
      addHisto(d, centre, fourn);
      msg("#formMsg", `PDF généré : ${fname}`, "ok");
    } catch (e) {
      console.error(e);
      msg("#formMsg", "Erreur lors de la génération : " + e.message, "err");
    }
  }

  function msg(sel, text, cls) { const el = $(sel); el.textContent = text; el.className = "msg" + (cls ? " " + cls : ""); }

  // ---------------------------------------------------------------- historique
  function getHisto() { try { return JSON.parse(localStorage.getItem(LS_HISTO)) || []; } catch (e) { return []; } }
  function addHisto(d, centre, fourn) {
    const h = getHisto();
    h.unshift({ ...d, _centre: centre.nom, _fourn: fourn.nom, _ts: Date.now() });
    localStorage.setItem(LS_HISTO, JSON.stringify(h.slice(0, MAX_HISTO)));
  }
  function resume(d) {
    const p = [];
    const aa = d.aa.filter((x) => x.actif).map((x) => `${x.cote} ${x.marque || ""} ${x.ns}`.trim());
    if (aa.length) p.push("AA : " + aa.join(", "));
    const n = (k) => d[k].filter((x) => x.actif).length;
    if (n("acc")) p.push(n("acc") + " acc.");
    if (n("eco")) p.push(n("eco") + " écout.");
    if (n("emb")) p.push(n("emb") + " emb.");
    return p.join(" · ");
  }
  function renderHisto() {
    const h = getHisto();
    $("#histoBody").innerHTML = h.length ? h.map((d, i) => `<tr>
      <td>${esc(d.numero)}</td><td>${esc(d.dateEnvoi)}</td><td>${esc(d._centre)}</td><td>${esc(d._fourn)}</td>
      <td>${esc(resume(d))}</td>
      <td><button class="secondary" data-reload="${i}">Reprendre</button> <button class="secondary" data-pdf="${i}">PDF</button></td></tr>`).join("")
      : `<tr><td colspan="6">Aucun bon.</td></tr>`;
  }
  $("#histoBody").addEventListener("click", (e) => {
    const h = getHisto();
    if (e.target.dataset.reload != null) {
      const d = clone(h[Number(e.target.dataset.reload)]);
      delete d.numero;
      buildItems(); restore({ ...d, dateEnvoi: today() }); showTab("bon");
    } else if (e.target.dataset.pdf != null) {
      const d = h[Number(e.target.dataset.pdf)];
      const centre = centreById(d.centreId), fourn = fournById(d.fournisseurId);
      window.SavPdf.build(d, { centre, fournisseur: fourn, causes: window.CAUSES_AA, causesAcc: window.CAUSES_ACC, causesEco: window.CAUSES_ECO, types: window.TYPES_DEMANDE, motifsEmbout: window.MOTIFS_EMBOUT })
        .save(`SAV_${fourn.nom.replace(/\s+/g, "")}_${d.numero}.pdf`);
    }
  });
  $("#btnClearHisto").addEventListener("click", () => {
    if (confirm("Effacer tout l'historique de ce poste ?")) { localStorage.removeItem(LS_HISTO); renderHisto(); }
  });

  // ---------------------------------------------------------------- paramètres
  const fld = (label, path, val, extra = "") =>
    `<label${extra}>${esc(label)}<input data-path="${esc(path)}" value="${esc(val)}"></label>`;

  function renderConfig() {
    $("#cfgCentres").innerHTML = CFG.centres.map((c, i) => `<div class="cfgblock">
      <h3>${esc(c.nom || "Centre")} ${CFG.centres.length > 1 ? `<button class="secondary" data-delcentre="${i}">Supprimer</button>` : ""}</h3>
      <div class="grid4">
        ${fld("Nom", `centres.${i}.nom`, c.nom)}
        ${fld("N° centre émetteur", `centres.${i}.numero`, c.numero)}
        ${fld("Téléphone", `centres.${i}.tel`, c.tel)}
        ${fld("Email", `centres.${i}.email`, c.email)}
        ${fld("Adresse", `centres.${i}.adresse`, c.adresse, ' class="span2"')}
        ${fld("CP", `centres.${i}.cp`, c.cp)}
        ${fld("Ville", `centres.${i}.ville`, c.ville)}
      </div>
      <div class="grid5" style="margin-top:8px">
        ${CFG.fournisseurs.map((f) => fld("Code client " + f.nom, `centres.${i}.codesClients.${f.id}`, (c.codesClients || {})[f.id] || "")).join("")}
      </div>
    </div>`).join("");

    $("#cfgFournisseurs").innerHTML = CFG.fournisseurs.map((f, i) => `<div class="cfgblock">
      <h3>${esc(f.nom)}</h3>
      <div class="grid4">
        ${fld("Nom", `fournisseurs.${i}.nom`, f.nom)}
        ${fld("Service", `fournisseurs.${i}.service`, f.service)}
        ${fld("Téléphone SAV", `fournisseurs.${i}.tel`, f.tel)}
        ${fld("Email SAV", `fournisseurs.${i}.email`, f.email)}
        ${fld("Adresse", `fournisseurs.${i}.adresse`, f.adresse, ' class="span2"')}
        ${fld("CP", `fournisseurs.${i}.cp`, f.cp)}
        ${fld("Ville", `fournisseurs.${i}.ville`, f.ville)}
        ${fld("Marques (séparées par des virgules)", `fournisseurs.${i}.marques`, (f.marques || []).join(", "), ' class="span2"')}
        ${fld("Garantie par défaut (années)", `fournisseurs.${i}.garantieAns`, f.garantieAns)}
      </div>
    </div>`).join("");

    $("#cfgAudios").value = (CFG.audioprothesistes || []).join("\n");
  }

  function readConfigForm() {
    const c = clone(CFG);
    $$("#tab-parametres [data-path]").forEach((inp) => {
      const parts = inp.dataset.path.split(".");
      let o = c;
      for (let k = 0; k < parts.length - 1; k++) { o[parts[k]] = o[parts[k]] ?? {}; o = o[parts[k]]; }
      const last = parts[parts.length - 1];
      let v = inp.value.trim();
      if (last === "marques") v = v.split(",").map((s) => s.trim()).filter(Boolean);
      if (last === "garantieAns") v = Number(v) || 0;
      o[last] = v;
    });
    c.audioprothesistes = $("#cfgAudios").value.split("\n").map((s) => s.trim()).filter(Boolean);
    return c;
  }

  function afterConfigChange() { saveConfig(); renderConfig(); fillSelects(); fillMarques(); updateInfo(); }

  $("#cfgCentres").addEventListener("click", (e) => {
    if (e.target.dataset.delcentre == null) return;
    CFG = readConfigForm();
    const i = Number(e.target.dataset.delcentre);
    if (!confirm(`Supprimer le centre "${CFG.centres[i].nom}" ?`)) return;
    CFG.centres.splice(i, 1);
    afterConfigChange();
  });
  $("#btnAddCentre").addEventListener("click", () => {
    CFG = readConfigForm();
    CFG.centres.push({ id: "centre" + Date.now(), nom: "Nouveau centre", numero: "", adresse: "", cp: "", ville: "", tel: "", email: "", codesClients: {} });
    renderConfig();
  });
  $("#btnSaveCfg").addEventListener("click", () => { CFG = readConfigForm(); afterConfigChange(); msg("#cfgMsg", "Paramètres enregistrés.", "ok"); });
  $("#btnResetCfg").addEventListener("click", () => {
    if (!confirm("Remplacer tous les paramètres par les valeurs par défaut ?")) return;
    CFG = clone(window.DEFAULT_CONFIG); afterConfigChange(); msg("#cfgMsg", "Paramètres réinitialisés.", "ok");
  });
  $("#btnExport").addEventListener("click", () => {
    CFG = readConfigForm(); saveConfig();
    const blob = new Blob([JSON.stringify(CFG, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "sav-audio-config.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("#fileImport").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const c = JSON.parse(await file.text());
      if (!Array.isArray(c.centres) || !Array.isArray(c.fournisseurs)) throw new Error("format invalide");
      CFG = c; afterConfigChange(); msg("#cfgMsg", "Configuration importée.", "ok");
    } catch (err) { msg("#cfgMsg", "Import impossible : " + err.message, "err"); }
    e.target.value = "";
  });

  // ---------------------------------------------------------------- init
  fillSelects();
  buildTypes();
  buildItems();
  wireForm();
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(LS_DRAFT)); } catch (e) { /* ignore */ }
  restore(draft || { dateEnvoi: today() });
})();
