// Configuration par défaut. Modifiable dans l'onglet "Paramètres" (stockée dans le navigateur)
// et exportable / importable en JSON pour la partager entre postes.
window.DEFAULT_CONFIG = {
  version: 1,
  centres: [
    {
      id: "centre1",
      nom: "Centre principal",
      numero: "0000",            // numéro du centre émetteur (imprimé + code-barres)
      adresse: "",
      cp: "",
      ville: "",
      tel: "",
      email: "",
      // code client du centre chez chaque fournisseur (imprimé + code-barres)
      codesClients: { sonova: "", prodition: "", wsa: "", starkey: "", gn: "" }
    }
  ],
  audioprothesistes: [],
  // Adresses issues de sources publiques (déc. 2026), À VÉRIFIER avant usage : l'adresse SAV peut différer du siège.
  fournisseurs: [
    { id: "sonova", nom: "Sonova France", service: "Service Après-Vente",
      adresse: "5 rue Maryse Bastié", cp: "69500", ville: "Bron",
      tel: "04 72 14 50 00", email: "service.client.france@phonak.com",
      marques: ["Phonak", "Unitron", "Hansaton", "Advanced Bionics"], garantieAns: 4 },
    { id: "prodition", nom: "Prodition (Demant)", service: "Service Après-Vente",
      adresse: "17 avenue des Louvresses", cp: "92230", ville: "Gennevilliers",
      tel: "", email: "",
      marques: ["Oticon", "Bernafon", "Sonic", "Philips"], garantieAns: 4 },
    { id: "wsa", nom: "WS Audiology France", service: "Service Après-Vente",
      adresse: "22 rue Dora Maar", cp: "93400", ville: "Saint-Ouen-sur-Seine",
      tel: "01 49 33 15 15", email: "",
      marques: ["Signia", "Widex", "Rexton", "Audio Service", "Coselgi", "A&M"], garantieAns: 4 },
    { id: "starkey", nom: "Starkey France", service: "Service Après-Vente",
      adresse: "23 rue Claude Nicolas Ledoux, Europarc Bât. 14", cp: "94000", ville: "Créteil",
      tel: "01 49 80 74 63", email: "",
      marques: ["Starkey", "Audibel", "NuEar", "Microtech"], garantieAns: 4 },
    { id: "gn", nom: "GN Hearing France", service: "Service Après-Vente",
      adresse: "Zone Silic, Bât. Liège, 1 place des États-Unis", cp: "94150", ville: "Rungis",
      tel: "01 75 37 70 00", email: "",
      marques: ["ReSound", "Beltone", "Interton", "Jabra Enhance"], garantieAns: 4 }
  ]
};

// Motifs SAV appareils (cochables, plusieurs possibles)
window.CAUSES_AA = [
  { id: "muet",        label: "Muet / pas de son" },
  { id: "faible",      label: "Son faible / perte de gain" },
  { id: "micro",       label: "Dysfonctionnement micro(s)" },
  { id: "ecouteur",    label: "Dysfonctionnement écouteur" },
  { id: "intermittent",label: "Panne intermittente" },
  { id: "grésillement",label: "Grésillements / bruit interne / distorsion" },
  { id: "larsen",      label: "Larsen anormal" },
  { id: "conso",       label: "Surconsommation pile / batterie" },
  { id: "charge",      label: "Problème de charge / chargeur" },
  { id: "bluetooth",   label: "Connectivité Bluetooth / appairage" },
  { id: "commandes",   label: "Bouton / commande / volume HS" },
  { id: "maintien",    label: "Problème de maintien / coque / fixation" },
  { id: "etancheite",  label: "Étanchéité / humidité / oxydation" },
  { id: "casse",       label: "Casse boîtier / coque fissurée" },
  { id: "programmation", label: "Non reconnu / erreur de programmation" },
  { id: "tlc",         label: "Bobine T / télécommande / app" }
];

window.TYPES_DEMANDE = [
  { id: "garantie", label: "Réparation sous garantie" },
  { id: "devis",    label: "Hors garantie : devis préalable" },
  { id: "hg_ok",    label: "Hors garantie : réparer sans devis" },
  { id: "echange",  label: "Échange standard" },
  { id: "controle", label: "Contrôle / expertise" },
  { id: "refab",    label: "Refabrication coque (intra)" }
];

window.MOTIFS_EMBOUT = ["Refaire (perte / casse)", "Modifier (blessure / inconfort)", "Mauvais maintien", "Larsen", "Changer matériau", "Ajouter / modifier évent"];
