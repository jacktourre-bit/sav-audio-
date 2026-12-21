# SAV audio : bons de retour fournisseurs

Application web autonome (HTML/JS, sans serveur, fonctionne hors ligne) qui génère un bon de retour SAV en PDF pré-rempli pour les 5 fournisseurs : Sonova, Prodition (Demant), WS Audiology, Starkey, GN Hearing.

## Utilisation
1. Ouvrir `index.html` dans Chrome, Edge ou Firefox (double-clic suffit).
2. **Paramètres** : renseigner le(s) centre(s), leur **n° de centre émetteur** et le **code client** de chaque centre chez chaque fournisseur. Vérifier les adresses fournisseurs. Cliquer sur *Enregistrer*.
3. **Nouveau bon** : choisir centre + fournisseur, cocher le type de demande, cocher la case de chaque élément envoyé (jusqu'à 2 aides auditives, 2 accessoires, 2 écouteurs, 2 embouts), cocher les pannes (**une cause est obligatoire pour chaque élément envoyé** : case cochée ou champ « Autre » ; sinon le bon n'est pas généré et le bloc est signalé en rouge), ajouter des notes (boutons de notes rapides ou texte libre), puis *Générer le PDF*.

Le bon tient sur **une seule page A4**, même rempli au maximum (vérifié avec 2 AA à 7 motifs chacune, 2 accessoires, 2 écouteurs, 2 embouts et notes).

Exemples : bon rempli au maximum `docs/exemple-bon-sav.pdf`, bon vierge générique `docs/bon-vierge-generique.pdf`.

**Bon vierge** : bouton *Bon vierge (PDF)* en bas du formulaire. Une page A4 à remplir à la main, avec toutes les causes en cases à cocher. Le centre (n° + code-barres) est pré-rempli ; le fournisseur est soit générique (cases des 5 fournisseurs), soit choisi (adresse + code client + code-barres).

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

## Saisie des pannes (catalogue générique)
Une cause est obligatoire pour chaque élément envoyé.
- Aides auditives : 24 causes classées par famille (son, composants, énergie, mécanique, environnement, connectivité, confort) + autre cause + observations.
- Accessoires : 9 causes. Écouteurs : 9 causes. Embouts : 8 demandes.
- 17 notes génériques ajoutables en un clic (constat, tests réalisés, contexte, prêt, demandes au fournisseur).
- Catalogue modifiable dans `js/config.js`.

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
