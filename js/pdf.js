// Génération du bon SAV en PDF, sur UNE page A4 (jsPDF + JsBarcode Code 128).
// Capacité garantie sur une page : 2 aides auditives, 2 accessoires, 2 écouteurs, 2 embouts + zone de notes.
(function () {
  "use strict";

  const PAGE_W = 210, PAGE_H = 297, M = 10, CW = PAGE_W - 2 * M;
  const NAVY = [22, 50, 79], GREY = [110, 119, 133], LIGHT = [242, 245, 248], RULE = [200, 206, 214];
  const SIDE = { D: { label: "OREILLE DROITE", short: "Droit", color: [200, 35, 35] }, G: { label: "OREILLE GAUCHE", short: "Gauche", color: [30, 90, 200] } };
  const FOOT_Y = PAGE_H - 7;          // pied de page
  const SIG_H = 11;                    // cadres signature
  const SIG_Y = FOOT_Y - 4 - SIG_H;    // haut des cadres signature

  function fmtDate(iso) {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function barcode(text) {
    const canvas = document.createElement("canvas");
    window.JsBarcode(canvas, String(text), { format: "CODE128", displayValue: false, margin: 0, height: 60, width: 2 });
    return { data: canvas.toDataURL("image/png"), ratio: canvas.width / canvas.height };
  }

  function build(d, ctx) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const { centre, fournisseur: f } = ctx;
    const codeClient = (centre.codesClients || {})[f.id] || "";
    let y = M;

    const font = (size, style = "normal", color = [0, 0, 0]) => { doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(...color); };
    const line = (x1, y1, x2, y2, c = RULE, w = 0.2) => { doc.setDrawColor(...c); doc.setLineWidth(w); doc.line(x1, y1, x2, y2); };
    const fit = (txt, w) => doc.splitTextToSize(String(txt || "—"), w)[0];

    function drawBarcode(text, x, yy, h, maxW) {
      if (!text) return 0;
      const b = barcode(text);
      const w = Math.min(h * b.ratio, maxW);
      doc.addImage(b.data, "PNG", x, yy, w, h);
      return w;
    }

    function checkbox(x, yy, checked, s = 3) {
      doc.setDrawColor(60, 60, 60); doc.setLineWidth(0.3);
      doc.rect(x, yy - s + 0.5, s, s);
      if (checked) {
        doc.setLineWidth(0.55);
        doc.line(x + 0.5, yy - s + 1, x + s - 0.5, yy);
        doc.line(x + s - 0.5, yy - s + 1, x + 0.5, yy);
      }
    }

    function sectionTitle(t) {
      doc.setFillColor(...NAVY);
      doc.rect(M, y, CW, 5, "F");
      font(8.5, "bold", [255, 255, 255]);
      doc.text(t, M + 2, y + 3.6);
      y += 6.5;
    }

    function lv(lbl, val, x, yy, w, size = 9) {
      font(6, "normal", GREY); doc.text(lbl.toUpperCase(), x, yy);
      font(size, "bold"); doc.text(fit(val, w), x, yy + 3.6);
    }

    // ================================================================ EN-TÊTE
    font(16, "bold", NAVY); doc.text("BON DE RETOUR SAV", M, y + 6);
    font(8.5, "normal", GREY); doc.text("Aides auditives, accessoires, écouteurs, embouts", M, y + 10.5);
    const rx = PAGE_W - M - 58;
    font(6.5, "normal", GREY); doc.text("N° DE BON", rx, y + 1.5);
    doc.text(`Date d'envoi : ${fmtDate(d.dateEnvoi)}`, PAGE_W - M, y + 1.5, { align: "right" });
    font(11, "bold"); doc.text(d.numero, rx, y + 6);
    drawBarcode(d.numero, rx, y + 7.3, 6.5, 58);
    y += 14.5;
    line(M, y, PAGE_W - M, y, NAVY, 0.5);
    y += 2.5;

    // ================================================================ EXPÉDITEUR / DESTINATAIRE
    const colW = (CW - 4) / 2, boxH = 31;
    function partyBox(x, title, lines, codeLabel, code, withBarcode) {
      doc.setFillColor(...LIGHT); doc.setDrawColor(...RULE); doc.setLineWidth(0.2);
      doc.roundedRect(x, y, colW, boxH, 1.2, 1.2, "FD");
      font(6, "bold", GREY); doc.text(title, x + 2.5, y + 3.8);
      font(9.5, "bold"); doc.text(fit(lines[0], colW - 5), x + 2.5, y + 7.8);
      font(7.5, "normal");
      lines.slice(1).filter(Boolean).slice(0, 4).forEach((l, k) => doc.text(fit(l, colW - 5), x + 2.5, y + 10.9 + k * 2.95));
      const by = y + 22.8;
      font(6, "normal", GREY); doc.text(codeLabel, x + 2.5, by);
      font(11, "bold", code ? [0, 0, 0] : [180, 35, 24]); doc.text(fit(code || "NON RENSEIGNÉ", 36), x + 2.5, by + 5);
      if (code && withBarcode) drawBarcode(code, x + 40, by - 2.2, 8.5, colW - 42.5);
    }
    partyBox(M, "EXPÉDITEUR (CENTRE ÉMETTEUR)",
      [centre.nom, centre.adresse, [centre.cp, centre.ville].filter(Boolean).join(" "), [centre.tel && "Tél. " + centre.tel, centre.email].filter(Boolean).join(" — ")],
      "N° CENTRE ÉMETTEUR", centre.numero, true);
    partyBox(M + colW + 4, "DESTINATAIRE (FOURNISSEUR)",
      [f.nom, f.service, f.adresse, [f.cp, f.ville].filter(Boolean).join(" "), [f.tel && "Tél. " + f.tel, f.email].filter(Boolean).join(" — ")],
      "CODE CLIENT", codeClient);
    y += boxH + 3;

    // ================================================================ INFOS + TYPE DE DEMANDE
    lv("Audioprothésiste", d.audio, M, y + 2, 44);
    lv("Réf. dossier patient", d.refPatient, M, y + 9.5, 44);
    const tx = M + 48, tw = (CW - 48) / 2;
    font(6, "normal", GREY); doc.text("TYPE DE DEMANDE", tx, y + 2);
    ctx.types.forEach((t, k) => {
      const x = tx + (k % 2) * tw, yy = y + 5.6 + Math.floor(k / 2) * 3.7;
      const on = d.types.includes(t.id);
      checkbox(x, yy, on, 2.8);
      font(7.5, on ? "bold" : "normal"); doc.text(fit(t.label, tw - 5), x + 4, yy);
    });
    y += Math.max(13.5, 5.6 + Math.ceil(ctx.types.length / 2) * 3.7);
    if (d.types.includes("exigence") && d.exigence) {
      font(7.5, "bold", [150, 70, 0]);
      const ex = doc.splitTextToSize("Exigence particulière (vue avec le commercial) : " + d.exigence, CW - 48).slice(0, 2);
      doc.text(ex, tx, y + 0.3);
      y += ex.length * 3.3;
    }
    y += 1.5;

    // ================================================================ AIDES AUDITIVES (côte à côte)
    const aas = d.aa.filter((a) => a.actif);
    if (aas.length) {
      sectionTitle(`AIDES AUDITIVES (${aas.length})`);
      const cards = aas.map((a) => {
        const causes = ctx.causes.filter((c) => (a.causes || []).includes(c.id)).map((c) => c.label);
        if (a.causeAutre) causes.push("Autre : " + a.causeAutre);
        font(7.5, "normal");
        const extra = [];
        if (a.joints) extra.push(...doc.splitTextToSize("Joints : " + a.joints, colW - 8));
        if (a.obs) extra.push(...doc.splitTextToSize("Obs. : " + a.obs, colW - 8).slice(0, 3));
        return { a, causes, extra };
      });
      const hOf = (c) => 37.7 + Math.max(1, c.causes.length) * 3.4 + c.extra.length * 3.1 + 1.5;
      const h = Math.max(...cards.map(hOf));

      cards.forEach((c, n) => {
        const a = c.a, side = SIDE[a.cote] || SIDE.D;
        const x = M + n * (colW + 4), y0 = y;
        doc.setDrawColor(...side.color); doc.setLineWidth(0.5); doc.rect(x, y0, colW, h);
        doc.setFillColor(...side.color); doc.rect(x, y0, colW, 5.5, "F");
        font(8.5, "bold", [255, 255, 255]);
        doc.text(`AIDE AUDITIVE ${n + 1} — ${side.label}`, x + 2, y0 + 3.9);
        if (a.finGarantie) {
          const ok = a.finGarantie >= (d.dateEnvoi || "");
          const txt = ok ? "SOUS GARANTIE" : "HORS GARANTIE";
          font(7, "bold", ok ? [30, 120, 60] : [180, 35, 24]);
          const w = doc.getTextWidth(txt) + 3;
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(x + colW - w - 1.5, y0 + 1, w, 3.6, 0.8, 0.8, "F");
          doc.text(txt, x + colW - w, y0 + 3.7);
        }
        const xi = x + 2.5, cw = colW - 5;
        let yy = y0 + 9;
        lv("Marque", a.marque, xi, yy, 28);
        lv("Modèle", a.modele, xi + 30, yy, cw - 30);
        yy += 7.5;
        lv("Énergie", a.energie, xi, yy, 26, 8.5);
        lv("Date de vente", fmtDate(a.dateVente), xi + 30, yy, 26, 8.5);
        lv("Fin de garantie", fmtDate(a.finGarantie), xi + 58, yy, 26, 8.5);
        yy += 7.5;
        // n° de série en entier sur sa ligne, code-barres pleine largeur dessous (lisible même pour un n° long)
        font(6, "normal", GREY); doc.text("N° DE SÉRIE", xi, yy + 1.2);
        font(10.5, "bold"); doc.text(fit(a.ns, cw - 16), xi + 15, yy + 1.5);
        if (a.ns) drawBarcode(a.ns, xi, yy + 2.8, 7.5, cw);
        yy += 13.2;
        font(6, "normal", GREY); doc.text("MOTIF(S) DE RETOUR", xi, yy);
        yy += 3.6;
        font(8, "bold");
        if (!c.causes.length) { doc.text("—", xi, yy); yy += 3.6; }
        c.causes.forEach((t) => {
          doc.setFillColor(...side.color); doc.circle(xi + 0.8, yy - 1, 0.7, "F");
          doc.text(fit(t, cw - 4), xi + 3, yy);
          yy += 3.4;
        });
        font(7.5, "normal");
        c.extra.forEach((l) => { doc.text(l, xi, yy); yy += 3.1; });
      });
      y += h + 2.5;
    }

    // ================================================================ TABLEAUX
    function table(title, cols, rows) {
      if (!rows.length) return;
      sectionTitle(title);
      font(6, "bold", GREY);
      let x = M;
      cols.forEach((c) => { doc.text(c.t.toUpperCase(), x + 1, y + 1.2); x += c.w; });
      y += 2.3;
      const hasBc = rows.some((r) => cols.some((c, k) => c.barcode && r[k]));
      const rowH = hasBc ? 10 : 6.5;
      rows.forEach((r) => {
        line(M, y, PAGE_W - M, y);
        let xx = M;
        cols.forEach((c, k) => {
          const v = r[k] || "";
          const mid = y + (hasBc ? 5.4 : 4.4);
          if (c.barcode && v) {
            font(8, "bold"); doc.text(fit(v, c.w - 2), xx + 1, y + 3.1);
            drawBarcode(v, xx + 1, y + 3.8, 5.6, c.w - 3);
          } else if (c.side) {
            const s = SIDE[v] || SIDE.D;
            font(8.5, "bold", s.color); doc.text(s.short, xx + 1, mid);
          } else {
            font(8, "normal");
            let t = doc.splitTextToSize(v || "—", c.w - 2);
            if (t.length > 2 && hasBc) { font(6.8, "normal"); t = doc.splitTextToSize(v, c.w - 2).slice(0, 3); doc.text(t, xx + 1, y + 2.6, { lineHeightFactor: 1.1 }); }
            else { t = t.slice(0, 2); doc.text(t, xx + 1, t.length > 1 ? mid - 1.6 : mid); }
          }
          xx += c.w;
        });
        y += rowH;
      });
      line(M, y, PAGE_W - M, y);
      y += 2.5;
    }

    const motifs = (x, list) => [...(list || []).filter((c) => (x.causes || []).includes(c.id)).map((c) => c.label), x.motif].filter(Boolean).join(" ; ");

    table("ACCESSOIRES",
      [{ t: "Désignation", w: 46 }, { t: "Marque", w: 24 }, { t: "N° de série", w: 44, barcode: true }, { t: "Fin garantie", w: 20 }, { t: "Motif", w: CW - 134 }],
      d.acc.filter((x) => x.actif).map((x) => [x.designation, x.marque, x.ns, x.finGarantie ? fmtDate(x.finGarantie) : "", motifs(x, ctx.causesAcc)]));

    table("ÉCOUTEURS",
      [{ t: "Côté", w: 15, side: true }, { t: "Réf. / modèle", w: 40 }, { t: "Puiss.", w: 12 }, { t: "Long.", w: 11 }, { t: "N° de série", w: 44, barcode: true }, { t: "Motif", w: CW - 122 }],
      d.eco.filter((x) => x.actif).map((x) => [x.cote, x.ref, x.puissance, x.longueur, x.ns, motifs(x, ctx.causesEco)]));

    table("EMBOUTS",
      [{ t: "Côté", w: 15, side: true }, { t: "Type", w: 32 }, { t: "Matériau", w: 24 }, { t: "Évent", w: 14 }, { t: "Demande", w: CW - 85 }],
      d.emb.filter((x) => x.actif).map((x) => {
        const m = (x.motifs || []).map((k) => ctx.motifsEmbout[k]).filter(Boolean);
        if (x.obs) m.push(x.obs);
        return [x.cote, x.type, x.materiau, x.event, m.join(" ; ")];
      }));

    // ================================================================ NOTES (remplit l'espace restant)
    sectionTitle("NOTES / REMARQUES DE L'AUDIOPROTHÉSISTE");
    const notesTop = y, notesBottom = SIG_Y - 2.5;
    const avail = notesBottom - notesTop;
    if (avail >= 8) {
      doc.setDrawColor(...RULE); doc.setLineWidth(0.2); doc.rect(M, notesTop, CW, avail);
      // texte saisi : 1 colonne puis 2 colonnes, taille réduite si besoin ; le surplus part en page 2
      const paras = d.remarques ? d.remarques.split("\n") : [];
      let size = 9, ncol = 1, lines = [], lh = 0, colWn = CW - 4, fits = false;
      outer: for (ncol = 1; ncol <= 2; ncol++) {
        colWn = (CW - 4 - (ncol - 1) * 4) / ncol;
        for (size = 9; size >= 6.5; size -= 0.5) {
          font(size, "normal");
          lines = paras.flatMap((p) => doc.splitTextToSize(p, colWn));
          lh = size * 0.42;
          if (Math.ceil(lines.length / ncol) * lh <= avail - 3) { fits = true; break outer; }
        }
      }
      if (!fits) { ncol = 2; size = 6.5; lh = size * 0.42; colWn = (CW - 8) / 2; font(size, "normal"); lines = paras.flatMap((p) => doc.splitTextToSize(p, colWn)); }
      const perCol = Math.max(1, Math.floor((avail - 3) / lh));
      let shown = lines.slice(0, perCol * ncol), rest = lines.slice(perCol * ncol);
      if (rest.length) shown[shown.length - 1] = "(suite des notes en page 2)";
      if (rest.length) rest = lines.slice(perCol * ncol - 1);
      font(size, "normal");
      const rows = Math.ceil(shown.length / ncol);
      shown.forEach((l, k) => doc.text(l, M + 2 + Math.floor(k / rows) * (colWn + 4), notesTop + 3.6 + (k % rows) * lh));
      if (rest.length) {
        doc.addPage(); const yp = M;
        doc.setFillColor(...NAVY); doc.rect(M, yp, CW, 5, "F");
        font(8.5, "bold", [255, 255, 255]); doc.text(`NOTES (suite) — bon ${d.numero}`, M + 2, yp + 3.6);
        font(9, "normal"); doc.text(rest, M + 2, yp + 10);
        doc.setPage(1);
        lines = shown;
      } else lines = new Array(rows);
      // lignes pointillées pour notes manuscrites dans l'espace libre
      let ly = notesTop + 3.6 + lines.length * lh + 4;
      doc.setLineDashPattern([0.6, 1.2], 0); doc.setDrawColor(170, 176, 184);
      for (; ly < notesBottom - 1.5; ly += 6) doc.line(M + 2, ly, PAGE_W - M - 2, ly);
      doc.setLineDashPattern([], 0);
    } else if (d.remarques) {
      // contenu exceptionnellement trop long : les notes passent en page 2
      doc.addPage(); y = M;
      sectionTitle("NOTES / REMARQUES DE L'AUDIOPROTHÉSISTE (suite du bon " + d.numero + ")");
      font(9, "normal"); doc.text(doc.splitTextToSize(d.remarques, CW - 4), M + 2, y + 3);
      doc.setPage(1);
    }

    // ================================================================ SIGNATURE
    doc.setDrawColor(...RULE); doc.setLineWidth(0.2);
    doc.rect(M, SIG_Y, colW, SIG_H);
    doc.rect(M + colW + 4, SIG_Y, colW, SIG_H);
    font(6, "bold", GREY);
    doc.text("CACHET ET SIGNATURE DU CENTRE", M + 2, SIG_Y + 3.3);
    doc.text("CADRE RÉSERVÉ AU FOURNISSEUR (n° dossier SAV / réception)", M + colW + 6, SIG_Y + 3.3);
    font(8, "normal");
    if (d.audio) doc.text(d.audio, M + 2, SIG_Y + SIG_H - 2);

    // ================================================================ PIED DE PAGE
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      line(M, FOOT_Y - 3, PAGE_W - M, FOOT_Y - 3);
      font(6.5, "normal", GREY);
      doc.text(`Bon ${d.numero} — ${centre.nom} (n° ${centre.numero}) > ${f.nom} (client ${codeClient || "?"})`, M, FOOT_Y);
      doc.text(`Page ${p}/${pages}`, PAGE_W - M, FOOT_Y, { align: "right" });
    }

    doc.setProperties({ title: `Bon SAV ${d.numero}`, subject: `SAV ${f.nom}`, creator: "sav-audio" });
    return doc;
  }

  // =====================================================================================
  // BON VIERGE GÉNÉRIQUE : une page A4 à remplir à la main, toutes les causes en cases à cocher.
  // centre : pré-rempli (n° + code-barres). fournisseur : optionnel (null = générique).
  // =====================================================================================
  function buildBlank(ctx) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const { centre, fournisseur: f, fournisseurs } = ctx;
    const codeClient = f ? (centre.codesClients || {})[f.id] || "" : "";
    let y = M;

    const font = (size, style = "normal", color = [0, 0, 0]) => { doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(...color); };
    const fit = (txt, w) => doc.splitTextToSize(String(txt || ""), w)[0] || "";
    const box = (x, yy, s = 2.6) => { doc.setDrawColor(60, 60, 60); doc.setLineWidth(0.25); doc.rect(x, yy - s + 0.4, s, s); };
    // champ à remplir : libellé + ligne pointillée
    function field(lbl, x, yy, w) {
      font(6, "normal", GREY); doc.text(lbl.toUpperCase(), x, yy);
      doc.setLineDashPattern([0.5, 0.8], 0); doc.setDrawColor(150, 156, 164); doc.setLineWidth(0.2);
      doc.line(x, yy + 4.2, x + w, yy + 4.2);
      doc.setLineDashPattern([], 0);
    }
    function inlineField(lbl, x, yy, w) {
      font(6, "normal", GREY); doc.text(lbl.toUpperCase(), x, yy);
      const lw = doc.getTextWidth(lbl.toUpperCase()) + 1.5;
      doc.setLineDashPattern([0.5, 0.8], 0); doc.setDrawColor(150, 156, 164); doc.setLineWidth(0.2);
      doc.line(x + lw, yy + 0.3, x + w, yy + 0.3);
      doc.setLineDashPattern([], 0);
    }
    // liste de cases à cocher sur une ou plusieurs lignes, renvoie la hauteur utilisée
    function checks(labels, x, yy, w, size = 6.6, step = 3.6) {
      font(size, "normal");
      let cx = x, cy = yy;
      labels.forEach((l) => {
        const lw = doc.getTextWidth(l) + 6;
        if (cx + lw > x + w) { cx = x; cy += step; }
        box(cx, cy); doc.text(l, cx + 3.4, cy); cx += lw;
      });
      return cy - yy + step;
    }
    function drawBarcode(text, x, yy, h, maxW) {
      const b = barcode(text);
      doc.addImage(b.data, "PNG", x, yy, Math.min(h * b.ratio, maxW), h);
    }
    function sectionTitle(t) {
      doc.setFillColor(...NAVY); doc.rect(M, y, CW, 5, "F");
      font(8.5, "bold", [255, 255, 255]); doc.text(t, M + 2, y + 3.6);
      y += 6.5;
    }

    // ---------------------------------------------------------------- en-tête
    font(16, "bold", NAVY); doc.text("BON DE RETOUR SAV", M, y + 6);
    font(8.5, "normal", GREY); doc.text("Aides auditives, accessoires, écouteurs, embouts", M, y + 10.5);
    field("N° de bon", PAGE_W - M - 80, y + 2, 40);
    field("Date d'envoi", PAGE_W - M - 34, y + 2, 34);
    y += 13.5;
    doc.setDrawColor(...NAVY); doc.setLineWidth(0.5); doc.line(M, y, PAGE_W - M, y);
    y += 2.5;

    // ---------------------------------------------------------------- parties
    const colW = (CW - 4) / 2, boxH = 30;
    [0, 1].forEach((n) => {
      const x = M + n * (colW + 4);
      doc.setFillColor(...LIGHT); doc.setDrawColor(...RULE); doc.setLineWidth(0.2);
      doc.roundedRect(x, y, colW, boxH, 1.2, 1.2, "FD");
      font(6, "bold", GREY); doc.text(n ? "DESTINATAIRE (FOURNISSEUR)" : "EXPÉDITEUR (CENTRE ÉMETTEUR)", x + 2.5, y + 3.8);
      const who = n ? f : centre;
      if (who) {
        font(9.5, "bold"); doc.text(fit(who.nom, colW - 5), x + 2.5, y + 7.8);
        font(7.5, "normal");
        const lines = n ? [f.service, f.adresse, [f.cp, f.ville].filter(Boolean).join(" ")]
          : [centre.adresse, [centre.cp, centre.ville].filter(Boolean).join(" "), centre.tel && "Tél. " + centre.tel];
        lines.filter(Boolean).slice(0, 3).forEach((l, k) => doc.text(fit(l, colW - 5), x + 2.5, y + 11.3 + k * 3.2));
      } else {
        // fournisseur générique : cases + lignes adresse
        checks(fournisseurs.map((ff) => ff.nom), x + 2.5, y + 8.5, colW - 5, 7, 3.8);
        doc.setLineDashPattern([0.5, 0.8], 0); doc.setDrawColor(150, 156, 164);
        [16, 20.5].forEach((dy) => doc.line(x + 2.5, y + dy, x + colW - 2.5, y + dy));
        doc.setLineDashPattern([], 0);
      }
      const code = n ? codeClient : centre.numero, by = y + 23;
      font(6, "normal", GREY); doc.text(n ? "CODE CLIENT" : "N° CENTRE ÉMETTEUR", x + 2.5, by);
      if (code) {
        font(11, "bold"); doc.text(fit(code, 36), x + 2.5, by + 5);
        if (!n) drawBarcode(code, x + 40, by - 2.2, 7.8, colW - 42.5);
      } else {
        doc.setLineDashPattern([0.5, 0.8], 0); doc.setDrawColor(150, 156, 164); doc.line(x + 2.5, by + 5, x + 45, by + 5); doc.setLineDashPattern([], 0);
      }
    });
    y += boxH + 3;

    // ---------------------------------------------------------------- infos + type de demande
    field("Audioprothésiste", M, y + 2, 42);
    field("Réf. dossier patient", M, y + 9.5, 42);
    font(6, "normal", GREY); doc.text("TYPE DE DEMANDE", M + 48, y + 2);
    const tw = (CW - 48) / 2;
    ctx.types.forEach((t, k) => {
      const x = M + 48 + (k % 2) * tw, yy = y + 5.8 + Math.floor(k / 2) * 4;
      box(x, yy); font(7.3, "normal"); doc.text(fit(t.id === "exigence" ? "Exigence particulière (commercial) : ________" : t.label, tw - 4), x + 3.6, yy);
    });
    y += Math.max(14, 5.8 + Math.ceil(ctx.types.length / 2) * 4) + 1.5;

    // ---------------------------------------------------------------- aides auditives
    sectionTitle("AIDES AUDITIVES");
    const causeCols = 3, ccw = (colW - 5) / causeCols, crow = 3.3;
    const nRows = Math.ceil(ctx.causes.length / causeCols);
    const cardH = 47 + nRows * crow;
    ["D", "G"].forEach((cote, n) => {
      const side = SIDE[cote], x = M + n * (colW + 4), y0 = y, xi = x + 2.5, cw = colW - 5;
      doc.setDrawColor(...side.color); doc.setLineWidth(0.5); doc.rect(x, y0, colW, cardH);
      doc.setFillColor(...side.color); doc.rect(x, y0, colW, 5.5, "F");
      font(8.5, "bold", [255, 255, 255]); doc.text(`AIDE AUDITIVE — ${side.label}`, x + 2, y0 + 3.9);
      let yy = y0 + 9;
      field("Marque", xi, yy, 26); field("Modèle", xi + 29, yy, cw - 29);
      yy += 7.5;
      field("N° de série", xi, yy, 40); field("Date de vente", xi + 43, yy, 20); field("Fin garantie", xi + 66, yy, cw - 66);
      yy += 8;
      font(6, "normal", GREY); doc.text("ÉNERGIE", xi, yy);
      checks(["Rechargeable", "Pile 10", "Pile 312", "Pile 13", "Pile 675"], xi + 12, yy, cw - 12, 6.6);
      yy += 4;
      font(6, "normal", GREY); doc.text("GARANTIE", xi, yy);
      checks(["Sous garantie", "Hors garantie"], xi + 12, yy, cw - 12, 6.6);
      yy += 4.5;
      font(6, "bold", GREY); doc.text("CAUSE(S) — OBLIGATOIRE : COCHER AU MOINS UNE CASE OU PRÉCISER « AUTRE »", xi, yy);
      yy += 3.6;
      // causes en colonnes (ordre vertical pour garder les familles groupées)
      ctx.causes.forEach((c, k) => {
        const col = Math.floor(k / nRows), row = k % nRows;
        const cx = xi + col * ccw, cy = yy + row * crow;
        box(cx, cy, 2.4); font(6.4, "normal"); doc.text(fit(c.court || c.label, ccw - 4), cx + 3.2, cy);
      });
      yy += nRows * crow + 1.5;
      inlineField("Autre cause", xi, yy, cw);
      yy += 5;
      inlineField("Joints / observations", xi, yy, cw);
    });
    y += cardH + 2.5;

    // ---------------------------------------------------------------- tableaux vierges
    function blankRows(title, n, fieldsDef, causes) {
      sectionTitle(title);
      for (let r = 0; r < n; r++) {
        let x = M + 1;
        fieldsDef.forEach(([lbl, w, opts]) => {
          if (opts) { font(6, "normal", GREY); doc.text(lbl.toUpperCase(), x, y + 2.8); checks(opts, x + doc.getTextWidth(lbl.toUpperCase()) + 1.5, y + 2.8, w, 7); }
          else inlineField(lbl, x, y + 2.8, x + w - 3 - x);
          x += w;
        });
        checks(causes, M + 1, y + 7, CW - 2, 6.4, 3.4);
        y += 10;
        doc.setDrawColor(...RULE); doc.setLineWidth(0.2); doc.line(M, y - 1, PAGE_W - M, y - 1);
      }
      y += 0.5;
    }
    const shortEmb = ctx.motifsEmbout.map((m) => m.replace(/\s*\(.*\)/, ""));
    blankRows("ACCESSOIRES", 2, [["Désignation", 70], ["Marque", 35], ["N° de série", 50], ["Fin garantie", 35]],
      ctx.causesAcc.map((c) => c.court || c.label).concat(["Autre : __________"]));
    blankRows("ÉCOUTEURS", 2, [["Côté", 22, ["D", "G"]], ["Réf. / modèle", 52], ["Puissance", 26], ["Longueur", 24], ["N° de série", 66]],
      ctx.causesEco.map((c) => c.court || c.label).concat(["Autre : __________"]));
    blankRows("EMBOUTS", 2, [["Côté", 22, ["D", "G"]], ["Type", 42], ["Matériau", 36], ["Évent", 26], ["Autre / obs.", 64]],
      shortEmb);

    // ---------------------------------------------------------------- notes + signature
    sectionTitle("NOTES / REMARQUES DE L'AUDIOPROTHÉSISTE");
    const nb = SIG_Y - 2.5;
    doc.setDrawColor(...RULE); doc.setLineWidth(0.2); doc.rect(M, y, CW, nb - y);
    doc.setLineDashPattern([0.6, 1.2], 0); doc.setDrawColor(170, 176, 184);
    for (let ly = y + 6; ly < nb - 1.5; ly += 6) doc.line(M + 2, ly, PAGE_W - M - 2, ly);
    doc.setLineDashPattern([], 0);

    doc.setDrawColor(...RULE); doc.setLineWidth(0.2);
    doc.rect(M, SIG_Y, colW, SIG_H); doc.rect(M + colW + 4, SIG_Y, colW, SIG_H);
    font(6, "bold", GREY);
    doc.text("CACHET ET SIGNATURE DU CENTRE", M + 2, SIG_Y + 3.3);
    doc.text("CADRE RÉSERVÉ AU FOURNISSEUR (n° dossier SAV / réception)", M + colW + 6, SIG_Y + 3.3);

    doc.setDrawColor(...RULE); doc.line(M, FOOT_Y - 3, PAGE_W - M, FOOT_Y - 3);
    font(6.5, "normal", GREY);
    doc.text(`Bon vierge — ${centre.nom} (n° ${centre.numero})${f ? " > " + f.nom + " (client " + (codeClient || "?") + ")" : ""}`, M, FOOT_Y);
    doc.setProperties({ title: "Bon SAV vierge", creator: "sav-audio" });
    return doc;
  }

  window.SavPdf = { build, buildBlank };
})();
