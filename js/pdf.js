// Génération du bon SAV en PDF (jsPDF + JsBarcode Code 128).
(function () {
  "use strict";

  const PAGE_W = 210, PAGE_H = 297, M = 12, CW = PAGE_W - 2 * M;
  const NAVY = [22, 50, 79], GREY = [110, 119, 133], LIGHT = [242, 245, 248];
  const SIDE = { D: { label: "OREILLE DROITE", color: [200, 35, 35] }, G: { label: "OREILLE GAUCHE", color: [30, 90, 200] } };

  function fmtDate(iso) {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  // Code 128 en PNG, renvoie aussi le ratio largeur/hauteur pour un placement sans déformation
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
    const line = (x1, y1, x2, y2, c = [200, 206, 214], w = 0.2) => { doc.setDrawColor(...c); doc.setLineWidth(w); doc.line(x1, y1, x2, y2); };
    const ensure = (h) => { if (y + h > PAGE_H - 14) { doc.addPage(); y = M; pageHeader(); } };

    // Code-barres : hauteur fixe, largeur proportionnelle plafonnée
    function drawBarcode(text, x, yy, h, maxW) {
      if (!text) return 0;
      const b = barcode(text);
      let w = h * b.ratio, hh = h;
      if (w > maxW) { w = maxW; hh = h; } // largeur plafonnée : on comprime horizontalement (reste lisible en Code 128 tant que maxW est raisonnable)
      doc.addImage(b.data, "PNG", x, yy, w, hh);
      return w;
    }

    function checkbox(x, yy, checked, s = 3.2) {
      doc.setDrawColor(60, 60, 60); doc.setLineWidth(0.3);
      doc.rect(x, yy - s + 0.6, s, s);
      if (checked) {
        doc.setLineWidth(0.6);
        doc.line(x + 0.6, yy - s + 1.2, x + s - 0.6, yy);
        doc.line(x + s - 0.6, yy - s + 1.2, x + 0.6, yy);
      }
    }

    function sectionTitle(t, keepWith = 12) {
      ensure(8 + keepWith);
      doc.setFillColor(...NAVY);
      doc.rect(M, y, CW, 6, "F");
      font(9.5, "bold", [255, 255, 255]);
      doc.text(t, M + 2, y + 4.2);
      y += 8;
    }

    function labelValue(lbl, val, x, yy, w) {
      font(6.8, "normal", GREY);
      doc.text(lbl.toUpperCase(), x, yy);
      font(9.5, "bold");
      const t = doc.splitTextToSize(val || "—", w);
      doc.text(t[0], x, yy + 4);
    }

    function pageHeader() {
      font(7.5, "normal", GREY);
      doc.text(`Bon SAV n° ${d.numero} — ${centre.nom} > ${f.nom} (suite)`, M, y + 3);
      y += 7;
    }

    // ---------------------------------------------------------------- en-tête
    font(17, "bold", NAVY);
    doc.text("BON DE RETOUR SAV", M, y + 6);
    font(9, "normal", GREY);
    doc.text("Aides auditives et accessoires", M, y + 11);

    font(8, "normal", GREY);
    doc.text("N° DE BON", PAGE_W - M - 62, y + 2);
    font(12, "bold");
    doc.text(d.numero, PAGE_W - M - 62, y + 7.5);
    drawBarcode(d.numero, PAGE_W - M - 62, y + 9, 7, 62);
    font(8, "normal", GREY);
    doc.text(`Date d'envoi : ${fmtDate(d.dateEnvoi)}`, PAGE_W - M - 62, y + 20);
    y += 24;
    line(M, y, PAGE_W - M, y, NAVY, 0.5);
    y += 4;

    // ---------------------------------------------------------------- expéditeur / destinataire
    const colW = (CW - 6) / 2, boxH = 45;
    function partyBox(x, title, lines, codeLabel, code) {
      doc.setFillColor(...LIGHT); doc.setDrawColor(200, 206, 214); doc.setLineWidth(0.2);
      doc.roundedRect(x, y, colW, boxH, 1.5, 1.5, "FD");
      font(7, "bold", GREY); doc.text(title, x + 3, y + 4.5);
      font(10.5, "bold"); doc.text(lines[0] || "—", x + 3, y + 9.5);
      font(8.5, "normal");
      let yy = y + 13.5;
      lines.slice(1).filter(Boolean).slice(0, 4).forEach((l) => { doc.text(doc.splitTextToSize(l, colW - 6)[0], x + 3, yy); yy += 3.6; });
      // Code + code-barres en bas du cadre
      const by = y + boxH - 15;
      font(7, "normal", GREY); doc.text(codeLabel, x + 3, by);
      font(12, "bold", code ? [0, 0, 0] : [180, 35, 24]); doc.text(code || "NON RENSEIGNÉ", x + 3, by + 5);
      if (code) drawBarcode(code, x + 3, by + 6.5, 7, colW - 6);
    }
    partyBox(M, "EXPÉDITEUR (CENTRE ÉMETTEUR)",
      [centre.nom, centre.adresse, [centre.cp, centre.ville].filter(Boolean).join(" "), [centre.tel && "Tél. " + centre.tel, centre.email].filter(Boolean).join(" — ")],
      "N° CENTRE ÉMETTEUR", centre.numero);
    partyBox(M + colW + 6, "DESTINATAIRE (FOURNISSEUR)",
      [f.nom, f.service, f.adresse, [f.cp, f.ville].filter(Boolean).join(" "), [f.tel && "Tél. " + f.tel, f.email].filter(Boolean).join(" — ")],
      `CODE CLIENT ${f.nom.toUpperCase()}`, codeClient);
    y += boxH + 4;

    // ---------------------------------------------------------------- infos générales
    labelValue("Audioprothésiste", d.audio, M, y + 3, 55);
    labelValue("Réf. dossier patient", d.refPatient, M + 60, y + 3, 45);
    y += 10;

    // Type de demande : toutes les options, cochées ou non
    font(6.8, "normal", GREY); doc.text("TYPE DE DEMANDE", M, y + 2); y += 6;
    const tw = CW / 3;
    ctx.types.forEach((t, k) => {
      const x = M + (k % 3) * tw, yy = y + Math.floor(k / 3) * 5.5;
      const on = d.types.includes(t.id);
      checkbox(x, yy, on);
      font(8.8, on ? "bold" : "normal"); doc.text(t.label, x + 5, yy);
    });
    y += Math.ceil(ctx.types.length / 3) * 5.5 + 2;

    // ---------------------------------------------------------------- aides auditives
    const aas = d.aa.filter((a) => a.actif);
    if (aas.length) {
      sectionTitle(`AIDES AUDITIVES (${aas.length})`, 45);
      aas.forEach((a, n) => {
        const causes = ctx.causes.filter((c) => (a.causes || []).includes(c.id)).map((c) => c.label);
        if (a.causeAutre) causes.push("Autre : " + a.causeAutre);
        const causeRows = Math.ceil(causes.length / 2) || 1;
        const obsLines = a.obs ? doc.splitTextToSize("Observations : " + a.obs, CW - 6) : [];
        const h = 34 + causeRows * 4.6 + obsLines.length * 4 + (a.joints ? 4 : 0);
        ensure(h + 3);

        const side = SIDE[a.cote] || SIDE.D;
        const y0 = y;
        doc.setDrawColor(...side.color); doc.setLineWidth(0.5);
        doc.rect(M, y0, CW, h);
        doc.setFillColor(...side.color); doc.rect(M, y0, 3, h, "F");

        font(10, "bold", side.color);
        doc.text(`AIDE AUDITIVE ${n + 1} — ${side.label}`, M + 6, y0 + 5.5);

        // statut garantie
        if (a.finGarantie) {
          const ok = a.finGarantie >= (d.dateEnvoi || "");
          const txt = ok ? "SOUS GARANTIE" : "HORS GARANTIE";
          font(9, "bold", [255, 255, 255]);
          const w = doc.getTextWidth(txt) + 6;
          doc.setFillColor(...(ok ? [30, 120, 60] : [180, 35, 24]));
          doc.roundedRect(PAGE_W - M - w - 3, y0 + 1.8, w, 5.2, 1, 1, "F");
          doc.text(txt, PAGE_W - M - w, y0 + 5.5);
        }

        let yy = y0 + 11;
        const x0 = M + 6;
        labelValue("Marque", a.marque, x0, yy, 35);
        labelValue("Modèle", a.modele, x0 + 38, yy, 50);
        labelValue("Énergie", a.energie, x0 + 92, yy, 25);
        labelValue("Date de vente", fmtDate(a.dateVente), x0 + 120, yy, 28);
        labelValue("Fin de garantie", fmtDate(a.finGarantie), x0 + 152, yy, 28);
        yy += 9;

        // N° de série : texte + code-barres
        font(6.8, "normal", GREY); doc.text("N° DE SÉRIE", x0, yy);
        font(13, "bold"); doc.text(a.ns || "—", x0, yy + 5.2);
        if (a.ns) drawBarcode(a.ns, x0 + 55, yy - 2.5, 9, 75);
        yy += 10;

        if (a.joints) { font(8.5, "normal"); doc.text("Éléments joints : " + a.joints, x0, yy); yy += 4; }

        font(6.8, "normal", GREY); doc.text("MOTIF(S) DE RETOUR", x0, yy); yy += 4;
        font(9, "bold");
        if (!causes.length) { doc.text("—", x0, yy); }
        causes.forEach((c, k) => {
          const cx = x0 + (k % 2) * ((CW - 10) / 2), cy = yy + Math.floor(k / 2) * 4.6;
          doc.setFillColor(...side.color); doc.circle(cx + 1, cy - 1.1, 0.8, "F");
          doc.text(doc.splitTextToSize(c, (CW - 10) / 2 - 5)[0], cx + 3.5, cy);
        });
        yy += causeRows * 4.6;
        if (obsLines.length) { font(8.5, "normal"); doc.text(obsLines, x0, yy); }

        y = y0 + h + 3;
      });
    }

    // ---------------------------------------------------------------- tableaux simples
    function table(title, cols, rows) {
      if (!rows.length) return;
      const rowH = rows.some((r) => cols.some((c, k) => c.barcode && r[k])) ? 12 : 9;
      sectionTitle(title, 5 + rowH);
      let x = M;
      font(6.8, "bold", GREY);
      cols.forEach((c) => { doc.text(c.t.toUpperCase(), x + 1, y + 3); x += c.w; });
      y += 4.5;
      rows.forEach((r) => {
        ensure(rowH);
        line(M, y, PAGE_W - M, y);
        let xx = M;
        cols.forEach((c, k) => {
          const v = r[k] || "";
          if (c.barcode && v) {
            font(9, "bold"); doc.text(v, xx + 1, y + 3.8);
            drawBarcode(v, xx + 1, y + 4.6, 6.4, c.w - 3);
          } else if (c.side) {
            const s = SIDE[v] || SIDE.D;
            font(9, "bold", s.color); doc.text(v === "G" ? "Gauche" : "Droit", xx + 1, y + 5.5);
          } else {
            font(8.8, "normal");
            const t = doc.splitTextToSize(v || "—", c.w - 2);
            doc.text(t.slice(0, 2), xx + 1, y + (t.length > 1 ? 3.8 : 5.5));
          }
          xx += c.w;
        });
        y += rowH;
      });
      line(M, y, PAGE_W - M, y);
      y += 4;
    }

    table("ACCESSOIRES",
      [{ t: "Désignation", w: 50 }, { t: "Marque", w: 26 }, { t: "N° de série", w: 46, barcode: true }, { t: "Fin garantie", w: 22 }, { t: "Motif", w: CW - 144 }],
      d.acc.filter((x) => x.actif).map((x) => [x.designation, x.marque, x.ns, x.finGarantie ? fmtDate(x.finGarantie) : "", x.motif]));

    table("ÉCOUTEURS",
      [{ t: "Côté", w: 16, side: true }, { t: "Réf. / modèle", w: 40 }, { t: "Puiss.", w: 14 }, { t: "Long.", w: 12 }, { t: "N° de série", w: 46, barcode: true }, { t: "Motif", w: CW - 128 }],
      d.eco.filter((x) => x.actif).map((x) => [x.cote, x.ref, x.puissance, x.longueur, x.ns, x.motif]));

    table("EMBOUTS",
      [{ t: "Côté", w: 16, side: true }, { t: "Type", w: 34 }, { t: "Matériau", w: 26 }, { t: "Évent", w: 16 }, { t: "Demande", w: CW - 92 }],
      d.emb.filter((x) => x.actif).map((x) => {
        const m = (x.motifs || []).map((k) => ctx.motifsEmbout[k]).filter(Boolean);
        if (x.obs) m.push(x.obs);
        return [x.cote, x.type, x.materiau, x.event, m.join(" ; ")];
      }));

    // ---------------------------------------------------------------- remarques
    sectionTitle("REMARQUES DE L'AUDIOPROTHÉSISTE", 10);
    font(9.5, "normal");
    const rem = doc.splitTextToSize(d.remarques || "—", CW - 4);
    rem.forEach((l) => { ensure(5); doc.text(l, M + 2, y + 3); y += 4.6; });
    y += 3;

    // ---------------------------------------------------------------- signature
    ensure(26);
    doc.setDrawColor(200, 206, 214); doc.setLineWidth(0.2);
    doc.rect(M, y, colW, 22);
    doc.rect(M + colW + 6, y, colW, 22);
    font(7, "bold", GREY);
    doc.text("CACHET ET SIGNATURE DU CENTRE", M + 2, y + 4);
    doc.text("CADRE RÉSERVÉ AU FOURNISSEUR (n° dossier SAV)", M + colW + 8, y + 4);
    font(8.5, "normal");
    if (d.audio) doc.text(d.audio, M + 2, y + 19);

    // ---------------------------------------------------------------- pied de page
    const pages = doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      line(M, PAGE_H - 10, PAGE_W - M, PAGE_H - 10);
      font(7, "normal", GREY);
      doc.text(`Bon ${d.numero} — ${centre.nom} (n° ${centre.numero}) > ${f.nom} (client ${codeClient || "?"})`, M, PAGE_H - 6);
      doc.text(`Page ${p}/${pages}`, PAGE_W - M, PAGE_H - 6, { align: "right" });
    }

    doc.setProperties({ title: `Bon SAV ${d.numero}`, subject: `SAV ${f.nom}`, creator: "sav-audio" });
    return doc;
  }

  window.SavPdf = { build };
})();
