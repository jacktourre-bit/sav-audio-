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

// ---------------------------------------------------------------------------
// Catalogue générique des causes SAV (valable pour toutes les marques).
// "groupe" sert à l'affichage ; "court" est le libellé imprimé sur le bon vierge.
// Ne pas changer les "id" (utilisés par l'historique).
// ---------------------------------------------------------------------------
window.CAUSES_AA = [
  // Son
  { id: "muet",          groupe: "Son",          court: "Muet",                 label: "Muet / pas de son" },
  { id: "faible",        groupe: "Son",          court: "Son faible",           label: "Son faible / perte de gain" },
  { id: "grésillement",  groupe: "Son",          court: "Grésillements",        label: "Grésillements / bruit interne / distorsion" },
  { id: "souffle",       groupe: "Son",          court: "Souffle",              label: "Souffle / bruit de fond excessif" },
  { id: "larsen",        groupe: "Son",          court: "Larsen",               label: "Larsen anormal" },
  { id: "intermittent",  groupe: "Son",          court: "Intermittent",         label: "Panne intermittente / coupures" },
  // Composants
  { id: "micro",         groupe: "Composants",   court: "Micro(s)",             label: "Dysfonctionnement micro(s)" },
  { id: "ecouteur",      groupe: "Composants",   court: "Écouteur",             label: "Dysfonctionnement écouteur" },
  { id: "tlc",           groupe: "Composants",   court: "Bobine T / télécde",   label: "Bobine T / télécommande / application" },
  // Énergie
  { id: "allumage",      groupe: "Énergie",      court: "Ne s'allume pas",      label: "Ne s'allume pas / s'éteint seul" },
  { id: "conso",         groupe: "Énergie",      court: "Surconsommation",      label: "Surconsommation pile / batterie" },
  { id: "charge",        groupe: "Énergie",      court: "Charge",               label: "Problème de charge / chargeur" },
  { id: "tiroir",        groupe: "Énergie",      court: "Tiroir / contacts",    label: "Tiroir pile / contacts défectueux" },
  // Mécanique
  { id: "commandes",     groupe: "Mécanique",    court: "Bouton / volume",      label: "Bouton / commande / volume HS" },
  { id: "casse",         groupe: "Mécanique",    court: "Casse",                label: "Casse boîtier / coque fissurée" },
  { id: "maintien",      groupe: "Mécanique",    court: "Maintien",             label: "Problème de maintien / coque / fixation" },
  { id: "coude",         groupe: "Mécanique",    court: "Coude / tube",         label: "Coude / tube / fil de rétention" },
  // Environnement
  { id: "etancheite",    groupe: "Environnement",court: "Humidité / oxydation", label: "Étanchéité / humidité / oxydation" },
  { id: "cerumen",       groupe: "Environnement",court: "Cérumen",              label: "Encrassement cérumen / débris" },
  // Connectivité et logiciel
  { id: "bluetooth",     groupe: "Connectivité", court: "Bluetooth",            label: "Connectivité Bluetooth / appairage" },
  { id: "streaming",     groupe: "Connectivité", court: "Streaming",            label: "Streaming audio / appels défaillants" },
  { id: "programmation", groupe: "Connectivité", court: "Programmation",        label: "Non reconnu / erreur de programmation" },
  { id: "firmware",      groupe: "Connectivité", court: "Mise à jour",          label: "Problème après mise à jour firmware" },
  // Confort
  { id: "inconfort",     groupe: "Confort",      court: "Inconfort",            label: "Inconfort / irritation / blessure" }
];

window.TYPES_DEMANDE = [
  { id: "garantie", label: "Réparation sous garantie" },
  { id: "devis",    label: "Hors garantie : devis préalable" },
  { id: "hg_ok",    label: "Hors garantie : réparer sans devis" },
  { id: "exigence", label: "Exigence particulière (vue avec le commercial)" },
  { id: "controle", label: "Contrôle / expertise" },
  { id: "refab",    label: "Refabrication coque (intra)" }
];

// Demandes embouts (l'ordre compte : l'historique stocke l'index)
window.MOTIFS_EMBOUT = [
  "Refaire (perte / casse)", "Modifier (blessure / inconfort)", "Mauvais maintien", "Larsen",
  "Changer matériau", "Ajouter / modifier évent", "Tube / canule à changer", "Empreinte jointe"
];

window.CAUSES_ACC = [
  { id: "charge",    court: "Charge",        label: "Ne charge plus / charge partielle" },
  { id: "appairage", court: "Appairage",     label: "Appairage / connexion impossible" },
  { id: "son",       court: "Pas de son",    label: "Pas de son / transmission coupée" },
  { id: "intermit",  court: "Intermittent",  label: "Fonctionnement intermittent" },
  { id: "autonomie", court: "Autonomie",     label: "Autonomie insuffisante" },
  { id: "bouton",    court: "Bouton/voyant", label: "Bouton / voyant défectueux" },
  { id: "casse",     court: "Casse",         label: "Casse / choc" },
  { id: "oxydation", court: "Oxydation",     label: "Oxydation / humidité" },
  { id: "cable",     court: "Câble/alim.",   label: "Câble / alimentation défectueux" }
];

window.CAUSES_ECO = [
  { id: "muet",       court: "Muet",          label: "Muet" },
  { id: "faible",     court: "Faible",        label: "Son faible" },
  { id: "distorsion", court: "Distorsion",    label: "Grésillements / distorsion" },
  { id: "intermit",   court: "Intermittent",  label: "Intermittent" },
  { id: "cable",      court: "Câble",         label: "Câble abîmé / coupé" },
  { id: "connecteur", court: "Connecteur",    label: "Connecteur abîmé" },
  { id: "ancrage",    court: "Ancrage/dôme",  label: "Ancrage / dôme cassé" },
  { id: "cerumen",    court: "Cérumen/oxyd.", label: "Bouché cérumen / oxydé" },
  { id: "micro",      court: "Micro (M&RIE)", label: "Micro intégré à l'écouteur défectueux" }
];

// Notes génériques ajoutées en un clic dans les remarques
window.NOTES_RAPIDES = [
  "Panne constatée au centre.",
  "Panne signalée par le patient, non reproduite au centre.",
  "Panne apparue progressivement.",
  "Panne apparue brutalement.",
  "Testé au coupleur : gain insuffisant.",
  "Testé au coupleur : distorsion élevée.",
  "Nettoyage + changement filtres / pare-cérumen sans effet.",
  "Testé avec pile / batterie neuve.",
  "Testé avec un autre écouteur : panne persistante.",
  "Testé avec un autre chargeur : panne persistante.",
  "Réinitialisation / reprogrammation sans effet.",
  "Exposition à l'humidité / à l'eau signalée.",
  "Chute ou choc signalé par le patient.",
  "Appareil de prêt remis au patient.",
  "Merci de joindre le rapport de réparation.",
  "Merci de rappeler le centre avant toute réparation.",
  "Retour urgent souhaité."
];
