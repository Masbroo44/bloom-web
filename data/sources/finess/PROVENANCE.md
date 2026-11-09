# Source « Se soigner » — FINESS géolocalisé

- Jeu : FINESS Extraction du Fichier des établissements (géolocalisés), data.gouv.fr
- Fichier : etalab-cs1100507 (établissements géolocalisés)
- URL : https://static.data.gouv.fr/resources/finess-extraction-du-fichier-des-etablissements/20260512-091152/etalab-cs1100507-stock-20260512-0339.csv
- Date d'extraction FINESS : 2026-05-04
- Téléchargé / traité le : 2026-11-10
- Licence : Licence Ouverte (Etalab)
- Filtre : commune de Toulouse (dépt 31, code commune 555) ; catégories conservées :
  Pharmacie d'Officine, Centre de Santé, Maison de santé (L.6223-3).
- Reprojection : Lambert-93 (EPSG:2154) → WGS84 (formules IGN, scripts/build-soin.mjs).
- Le CSV brut (~48 Mo) n'est pas versionné : le re-télécharger depuis l'URL ci-dessus
  puis relancer `node scripts/build-soin.mjs <csv>`.
- FINESS ne fournit pas d'horaires : la fiche affiche « Horaires : à vérifier ».
  Aucun de ces lieux n'est noté ; aucune recherche « Se soigner » n'est journalisée.

Comptage (2026-05-04) : {"Maison de santé":19,"Centre de santé":38,"Pharmacie":152} — total 209.
