/**
 * Module de gestion de la base de données IndexedDB
 * Gère toutes les opérations CRUD (Create, Read, Update, Delete)
 */

const DB = {
    name: 'WikiDB',
    version: 1,
    storeName: 'articles',
    db: null,

    /**
     * Initialise la connexion IndexedDB
     * Crée le store si nécessaire
     */
    init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.name, this.version);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Créer le store s'il n'existe pas
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const store = db.createObjectStore(this.storeName, {
                        keyPath: 'id',
                        autoIncrement: true
                    });

                    // Index pour la recherche
                    store.createIndex('titre', 'titre', { unique: false });
                    store.createIndex('categorie', 'categorie', { unique: false });
                    store.createIndex('texte', 'texte', { unique: false });
                }
            };
        });
    },

    /**
     * Crée un nouvel article
     * @param {Object} article - {titre, texte, categorie}
     * @returns {Promise<number>} ID de l'article créé
     */
    create(article) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);

            const request = store.add({
                titre: article.titre.trim(),
                texte: article.texte.trim(),
                categorie: article.categorie.trim() || 'indéfini',
                dateCreation: new Date().toISOString()
            });

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Récupère un article par son ID
     * @param {number} id
     * @returns {Promise<Object>}
     */
    get(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.get(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Récupère tous les articles
     * @returns {Promise<Array>}
     */
    getAll() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Met à jour un article existant
     * @param {number} id
     * @param {Object} article - {titre, texte, categorie}
     * @returns {Promise}
     */
    update(id, article) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);

            const request = store.put({
                id: id,
                titre: article.titre.trim(),
                texte: article.texte.trim(),
                categorie: article.categorie.trim() || 'indéfini',
                dateModification: new Date().toISOString()
            });

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Supprime un article
     * @param {number} id
     * @returns {Promise}
     */
    delete(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Recherche des articles par terme
     * Cherche dans titre, texte et catégorie
     * @param {string} query
     * @returns {Promise<Array>} Articles correspondants avec score de pertinence
     */
    search(query) {
        return new Promise(async (resolve, reject) => {
            try {
                const articles = await this.getAll();
                const lowerQuery = query.toLowerCase().trim();

                if (!lowerQuery) {
                    resolve([]);
                    return;
                }

                const results = articles
                    .map(article => {
                        const titreMatch = article.titre.toLowerCase().includes(lowerQuery);
                        const texteMatch = article.texte.toLowerCase().includes(lowerQuery);
                        const catMatch = article.categorie.toLowerCase().includes(lowerQuery);

                        // Calcul score de pertinence
                        let score = 0;
                        if (titreMatch) score += 3;
                        if (texteMatch) score += 1;
                        if (catMatch) score += 2;

                        return {
                            article,
                            score,
                            matchTitre: titreMatch,
                            matchTexte: texteMatch,
                            matchCategorie: catMatch
                        };
                    })
                    .filter(result => result.score > 0)
                    .sort((a, b) => b.score - a.score);

                resolve(results);
            } catch (error) {
                reject(error);
            }
        });
    },

    /**
     * Récupère toutes les catégories uniques
     * @returns {Promise<Array>} Liste des catégories avec nombre d'articles
     */
    getCategories() {
        return new Promise(async (resolve, reject) => {
            try {
                const articles = await this.getAll();
                const categoriesMap = new Map();

                articles.forEach(article => {
                    const cat = article.categorie;
                    if (!categoriesMap.has(cat)) {
                        categoriesMap.set(cat, {
                            nom: cat,
                            articles: []
                        });
                    }
                    categoriesMap.get(cat).articles.push(article);
                });

                resolve(Array.from(categoriesMap.values()));
            } catch (error) {
                reject(error);
            }
        });
    }
};
