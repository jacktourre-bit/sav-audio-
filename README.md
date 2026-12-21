# SAV audio : bons de retour fournisseurs

Application web autonome (HTML/JS, sans serveur, fonctionne hors ligne) qui génère un bon de retour SAV en PDF pré-rempli pour les 5 fournisseurs : Sonova, Prodition (Demant), WS Audiology, Starkey, GN Hearing.

## Utilisation
1. Ouvrir `index.html` dans Chrome, Edge ou Firefox (double-clic suffit).
2. **Paramètres** : renseigner le(s) centre(s), leur **n° de centre émetteur** et le **code client** de chaque centre chez chaque fournisseur. Vérifier les adresses fournisseurs. Cliquer sur *Enregistrer*.
3. **Nouveau bon** : choisir centre + fournisseur, cocher le type de demande, cocher la case de chaque élément envoyé (jusqu'à 2 aides auditives, 2 accessoires, 2 écouteurs, 2 embouts), cocher les pannes, ajouter des notes (boutons de notes rapides ou texte libre), puis *Générer le PDF*.

Le bon tient sur **une seule page A4**, même rempli au maximum (vérifié avec 2 AA à 7 motifs chacune, 2 accessoires, 2 écouteurs, 2 embouts et notes).

Exemple de sortie (bon rempli au maximum) : `docs/exemple-bon-sav.pdf`.

## Contenu du PDF
- N° de bon unique (`<n° centre>-<AAAAMMJJ>-<séquence>`) en clair + code-barres.
- Expéditeur : centre, **n° centre émetteur en clair + code-barres**.
- Destinataire : fournisseur, **code client en clair + code-barres**.
- Par aide auditive : côté (rouge = droite, bleu = gauche), marque, modèle, énergie, **n° de série en clair + code-barres**, date de vente, fin de garantie, badge *Sous / Hors garantie*, motifs cochés.
- Accessoires, écouteurs, embouts en tableaux avec motifs cochés (n° de série en code-barres si présent).
- Type de demande : sous garantie, hors garantie avec/sans devis, contrôle, refabrication coque, **exigence particulière vue avec l'équipe commerciale** (texte précisé imprimé sur le bon).
- Zone de notes qui occupe l'espace restant de la page, avec lignes pour notes manuscrites ; si le texte est trop long : passage en 2 colonnes puis suite en page 2.
- Cadre cachet/signature et cadre réservé fournisseur.

Codes-barres : Code 128 (lisible par toute douchette standard).

## Saisie des pannes
- Aides auditives : 16 motifs (muet, son faible, micro, écouteur, intermittent, grésillements, larsen, surconsommation, charge, Bluetooth, commandes, maintien, étanchéité, casse, programmation, bobine T/app) + autre motif + observations.
- Accessoires : 8 motifs (charge, appairage, transmission, intermittent, autonomie, bouton/voyant, casse, oxydation) + précisions.
- Écouteurs : 8 motifs (muet, faible, distorsion, intermittent, câble, connecteur, ancrage/dôme, cérumen/oxydation) + précisions.
- Embouts : refaire, modifier, maintien, larsen, matériau, évent + observations.
- Notes rapides en un clic (panne constatée/non reproduite, test coupleur, nettoyage sans effet, appareil de prêt, rappeler avant réparation, urgent…). Listes modifiables dans `js/config.js`.

## Comportements utiles
- Fin de garantie calculée automatiquement depuis la date de vente (durée par défaut réglable par fournisseur, 4 ans), modifiable.
- Le formulaire est sauvegardé en brouillon automatiquement.
- Une douchette peut scanner directement dans les champs n° de série (la touche Entrée ne soumet pas le formulaire).
- **Historique** : les 200 derniers bons, avec *Reprendre* (dupliquer) et *PDF* (régénérer).
- Config exportable / importable en JSON pour l'installer à l'identique sur plusieurs postes.

## Données
Tout est stocké dans le navigateur du poste (localStorage) : rien n'est envoyé sur Internet. Le champ patient est volontairement limité à une référence (initiales / n° de dossier). Effacer les données du navigateur efface config, brouillon et historique : exporter la config.

## À vérifier
Les adresses fournisseurs pré-remplies proviennent de sources publiques (sièges sociaux) et doivent être confirmées : l'adresse SAV peut différer du siège.

## Bibliothèques incluses (`lib/`)
- jsPDF 2.5.2 (MIT)
- JsBarcode 3.12.3, module Code 128 (MIT)
