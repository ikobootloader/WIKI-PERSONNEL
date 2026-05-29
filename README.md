# Wiki Personnel

Application web locale de gestion de connaissances personnelles (wiki).

## Description

Wiki Personnel est une application monopage permettant de créer, organiser et rechercher des articles de documentation personnelle. Les données sont stockées localement dans le navigateur via IndexedDB.

## Fonctionnalités

- **CRUD complet** : Créer, lire, modifier et supprimer des articles
- **Recherche en temps réel** : Recherche instantanée dans titres, contenus et catégories avec score de pertinence
- **Catégorisation** : Organisation par catégories avec autocomplétion
- **Catalogue** : Vue organisée par catégories
- **Éditeur WYSIWYG** : Éditeur Quill.js avec formatage riche (gras, italique, listes, titres, couleurs, liens, images)
- **Prévisualisation temps réel** : Aperçu instantané du rendu final pendant la saisie
- **Images base64** : Support d'images intégrées directement dans les articles
- **Stockage local** : Données persistantes via IndexedDB, aucun serveur requis

## Prérequis

- Navigateur moderne supportant IndexedDB (Chrome, Firefox, Edge, Safari)
- Aucun serveur, npm ou Node.js requis

## Installation

1. Télécharger tous les fichiers du projet
2. Ouvrir `index.html` directement dans un navigateur

## Structure du projet

```
.
├── index.html              # Point d'entrée de l'application
├── js/
│   ├── db.js              # Couche IndexedDB (CRUD)
│   ├── data.js            # Validation et formatage des données
│   ├── ui.js              # Gestion de l'interface utilisateur
│   └── app.js             # Orchestrateur principal
├── README.md              # Documentation
└── CHANGELOG.md           # Historique des modifications
```

## Architecture

### Modules

**db.js** - Gestion IndexedDB
- `init()` : Initialise la base de données
- `create(article)` : Crée un article
- `get(id)` : Récupère un article
- `getAll()` : Récupère tous les articles
- `update(id, article)` : Met à jour un article
- `delete(id)` : Supprime un article
- `search(query)` : Recherche avec scoring de pertinence
- `getCategories()` : Récupère les catégories uniques

**data.js** - Logique métier
- `sanitizeHTML(text)` : Sécurisation des entrées
- `restoreHTML(text)` : Restauration du formatage
- `prepareForStorage(text)` : Formatage pour stockage
- `validate(article)` : Validation des données
- `formatForDisplay(article)` : Formatage pour affichage
- `suggestCategories(allCategories, input)` : Suggestions de catégories
- `getRelevanceLabel(searchResult)` : Génère les libellés de pertinence

**ui.js** - Interface utilisateur
- Rendu des vues (recherche, article, catalogue, catégorie)
- Gestion des formulaires (ajout/modification)
- Interactions DOM et événements
- Formatage de texte (balises HTML)

**app.js** - Orchestration
- Initialisation de l'application
- Coordination des modules
- Gestion des actions utilisateur

## Utilisation

### Ajouter un article

1. Cliquer sur **Ajouter**
2. Remplir le titre (obligatoire)
3. Saisir une catégorie (optionnel, "indéfini" par défaut)
4. Rédiger le contenu dans l'éditeur Quill :
   - Utiliser la toolbar pour le formatage (gras, italique, listes, etc.)
   - Insérer des liens et des images
   - Ajuster l'alignement et les couleurs
   - Observer la prévisualisation en temps réel en dessous
5. Cliquer sur **Envoyer**

### Rechercher

Taper dans le champ de recherche. Les résultats s'affichent instantanément avec indication de pertinence :
- Trouvé dans titre, contenu et catégorie
- Trouvé dans titre et contenu
- Trouvé uniquement dans le titre/contenu/catégorie

### Modifier un article

1. Afficher un article (via recherche ou catalogue)
2. Cliquer sur **Modifier**
3. Effectuer les modifications
4. Cliquer sur **Envoyer**

### Supprimer un article

1. Afficher un article
2. Cliquer sur **Supprimer**
3. Confirmer la suppression

### Catalogue

Cliquer sur **Catalogue** pour voir tous les articles organisés par catégories.

## Format des données

Les articles sont stockés dans IndexedDB avec la structure suivante :

```javascript
{
  id: number,                    // Auto-généré
  titre: string,                 // Titre de l'article
  texte: string,                 // Contenu HTML
  categorie: string,             // Catégorie
  dateCreation: string,          // ISO 8601
  dateModification: string       // ISO 8601 (si modifié)
}
```

## Sécurité

- Éditeur Quill.js qui génère du HTML sécurisé
- Validation des données avant enregistrement
- Quill gère nativement la sanitisation du contenu
- Images encodées en base64 (pas de chargement externe)

## Limitations

- Stockage limité par les quotas IndexedDB du navigateur (généralement plusieurs centaines de Mo)
- Pas de synchronisation multi-appareils (données locales uniquement)
- Pas d'export/import de données (fonctionnalité future)

## Support navigateurs

- Chrome/Edge : ✓
- Firefox : ✓
- Safari : ✓
- Internet Explorer : ✗ (obsolète)

## Licence

Projet personnel - Utilisation libre
