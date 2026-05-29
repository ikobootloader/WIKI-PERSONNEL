# Changelog

## [2.0.1] - 2026-05-29

### Intégration éditeur WYSIWYG

**Quill.js**
- Remplacement du textarea par l'éditeur Quill.js
- Interface WYSIWYG complète (gras, italique, listes, alignement, etc.)
- Support images en base64
- Toolbar riche : titres, formatage, couleurs, listes, liens, images
- Prévisualisation en temps réel du rendu final

**Simplifications**
- Suppression anciens boutons de formatage HTML
- Simplification de data.js (Quill génère du HTML standard)
- Suppression fonctions prepareForStorage complexes

**Interface**
- Zone de prévisualisation en temps réel (titre + contenu)
- Mise à jour automatique lors de la saisie
- Scrollbar personnalisée avec curseur visible

---

## [2.0.0] - 2026-05-29

### Refonte complète

**Migration ActiveX → IndexedDB**
- Remplacement complet de la couche de stockage ActiveX par IndexedDB
- Support multi-navigateurs (Chrome, Firefox, Edge, Safari)
- Suppression de la dépendance à Internet Explorer

**Architecture modulaire**
- Séparation du code en 4 modules spécialisés :
  - `db.js` : Couche de données IndexedDB
  - `data.js` : Validation et formatage
  - `ui.js` : Interface utilisateur
  - `app.js` : Orchestration
- Code organisé par domaine métier
- Séparation des responsabilités (SoC)
- Commentaires complets pour faciliter la maintenance

**Améliorations fonctionnelles**
- Recherche avec scoring de pertinence
- Suggestions de catégories avec autocomplétion
- Validation des données avant enregistrement
- Sanitisation HTML pour prévenir les injections XSS
- Timestamps de création et modification

**Corrections**
- Suppression de la variable `direction` non définie
- Gestion correcte des caractères spéciaux
- Simplification du système de parsing (suppression des regex complexes)
- Correction de l'incrémentation des IDs
- Gestion cohérente des catégories

**Suppressions**
- Système multi-bases (BDDWIKI, BDDX, BDDY) remplacé par une base unique
- Gestion par cookies obsolète
- Parsing regex du format texte propriétaire
- Code ActiveX
- Support Internet Explorer

**Interface**
- Préservation de l'interface visuelle d'origine
- Amélioration de l'UX (preview en temps réel, meilleurs messages)
- Simplification du code HTML

---

## [1.0.0] - 2024-08-19

### Version initiale ActiveX

**Fonctionnalités**
- CRUD articles (Créer, Lire, Modifier, Supprimer)
- Recherche dans titres, contenus et catégories
- Catalogue par catégories
- Formatage HTML (gras, italique, liens, images)
- Système multi-bases (3 bases distinctes)

**Technique**
- Stockage via ActiveX (Scripting.FileSystemObject)
- Format texte propriétaire avec regex
- Gestion par cookies
- Compatible IE/Edge en mode compatibilité uniquement
