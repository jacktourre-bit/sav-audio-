# SAV audio : bons de retour fournisseurs

Application web autonome (HTML/JS, sans serveur, fonctionne hors ligne) qui génère un bon de retour SAV en PDF pré-rempli pour les 5 fournisseurs : Sonova, Prodition (Demant), WS Audiology, Starkey, GN Hearing.

## Utilisation
1. Ouvrir `index.html` dans Chrome, Edge ou Firefox (double-clic suffit).
2. **Paramètres** : renseigner le(s) centre(s), leur **n° de centre émetteur** et le **code client** de chaque centre chez chaque fournisseur. Vérifier les adresses fournisseurs. Cliquer sur *Enregistrer*.
3. **Nouveau bon** : choisir centre + fournisseur, cocher le type de demande, remplir jusqu'à 2 aides auditives, 2 accessoires, 2 écouteurs, 2 embouts, cocher les motifs, ajouter les remarques, puis *Générer le PDF*.

Exemple de sortie : `docs/exemple-bon-sav.pdf`.

## Contenu du PDF
- N° de bon unique (`<n° centre>-<AAAAMMJJ>-<séquence>`) en clair + code-barres.
- Expéditeur : centre, **n° centre émetteur en clair + code-barres**.
- Destinataire : fournisseur, **code client en clair + code-barres**.
- Par aide auditive : côté (rouge = droite, bleu = gauche), marque, modèle, énergie, **n° de série en clair + code-barres**, date de vente, fin de garantie, badge *Sous / Hors garantie*, motifs cochés.
- Accessoires, écouteurs, embouts en tableaux (n° de série en code-barres si présent).
- Remarques de l'audioprothésiste, cadre cachet/signature et cadre réservé fournisseur.

Codes-barres : Code 128 (lisible par toute douchette standard).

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
