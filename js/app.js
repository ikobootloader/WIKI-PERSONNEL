/**
 * Module principal d'orchestration
 * Coordonne les interactions entre DB, Data et UI
 */

const App = {
    /**
     * Initialise l'application
     */
    async init() {
        try {
            // Initialiser IndexedDB
            await DB.init();

            // Initialiser les éléments DOM
            UI.initElements();

            // Attacher les événements
            this.bindEvents();

            console.log('Wiki initialisé avec succès');
        } catch (error) {
            console.error('Erreur d\'initialisation:', error);
            alert('Erreur lors de l\'initialisation de l\'application');
        }
    },

    /**
     * Attache tous les événements DOM
     */
    bindEvents() {
        // Recherche
        UI.elements.searchInput.addEventListener('keyup', () => this.handleSearch());

        // Prévisualisation du titre
        UI.elements.titreInput.addEventListener('keyup', () => UI.updatePreview());

        // Suggestions catégories
        UI.elements.categorieInput.addEventListener('keyup', () => this.handleCategorySuggestions());
        UI.elements.categorieInput.addEventListener('blur', () => {
            setTimeout(() => {
                UI.elements.categorieSuggestions.style.display = 'none';
            }, 150);
        });

        // Menu global
        document.getElementById('titreWiki').addEventListener('click', () => {
            location.reload();
        });

        // Bouton scroll to top
        window.addEventListener('scroll', () => {
            const btn = document.getElementById('myBtn');
            if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
                btn.style.display = 'block';
            } else {
                btn.style.display = 'none';
            }
        });
    },

    /**
     * Gère la recherche
     */
    async handleSearch() {
        const query = UI.elements.searchInput.value;

        if (!query.trim()) {
            UI.elements.searchResults.innerHTML = '';
            return;
        }

        try {
            const results = await DB.search(query);
            UI.renderSearchResults(results);
        } catch (error) {
            console.error('Erreur de recherche:', error);
            alert('Erreur lors de la recherche');
        }
    },

    /**
     * Gère les suggestions de catégories
     */
    async handleCategorySuggestions() {
        const input = UI.elements.categorieInput.value;

        try {
            const categories = await DB.getCategories();
            const suggestions = Data.suggestCategories(categories, input);
            UI.renderCategorySuggestions(suggestions);
        } catch (error) {
            console.error('Erreur suggestions:', error);
        }
    },

    /**
     * Affiche un article
     * @param {number} id
     */
    async displayArticle(id) {
        try {
            const article = await DB.get(id);
            if (!article) {
                alert('Article introuvable');
                return;
            }
            UI.renderArticle(article);
        } catch (error) {
            console.error('Erreur affichage article:', error);
            alert('Erreur lors de l\'affichage de l\'article');
        }
    },

    /**
     * Affiche le catalogue
     */
    async displayCatalog() {
        try {
            const categories = await DB.getCategories();
            UI.renderCatalog(categories);
        } catch (error) {
            console.error('Erreur affichage catalogue:', error);
            alert('Erreur lors de l\'affichage du catalogue');
        }
    },

    /**
     * Affiche une catégorie spécifique
     * @param {string} categoryName
     */
    async displayCategory(categoryName) {
        try {
            const allArticles = await DB.getAll();
            const articles = allArticles.filter(a => a.categorie === categoryName);
            UI.renderCategory(categoryName, articles);
        } catch (error) {
            console.error('Erreur affichage catégorie:', error);
            alert('Erreur lors de l\'affichage de la catégorie');
        }
    },

    /**
     * Affiche le formulaire d'ajout
     */
    addArticle() {
        UI.showAddForm();
    },

    /**
     * Affiche le formulaire d'édition
     * @param {number} id
     */
    async editArticle(id) {
        try {
            const article = await DB.get(id);
            if (!article) {
                alert('Article introuvable');
                return;
            }
            UI.showEditForm(article);
        } catch (error) {
            console.error('Erreur chargement article:', error);
            alert('Erreur lors du chargement de l\'article');
        }
    },

    /**
     * Sauvegarde un article (création ou modification)
     * @param {number|null} id - null pour création
     */
    async saveArticle(id) {
        const article = {
            titre: UI.elements.titreInput.value,
            texte: UI.getQuillContent(),
            categorie: UI.elements.categorieInput.value || 'indéfini'
        };

        // Validation
        const validation = Data.validate(article);
        if (!validation.valid) {
            alert('Erreur:\n' + validation.errors.join('\n'));
            return;
        }

        try {
            if (id === null) {
                // Création
                const newId = await DB.create(article);
                alert('Article ajouté!');
                this.displayArticle(newId);
            } else {
                // Modification
                await DB.update(id, article);
                alert('Article modifié!');
                this.displayArticle(id);
            }
        } catch (error) {
            console.error('Erreur sauvegarde:', error);
            alert('Erreur lors de la sauvegarde de l\'article');
        }
    },

    /**
     * Supprime un article
     * @param {number} id
     */
    async deleteArticle(id) {
        if (!confirm('Voulez-vous vraiment supprimer cet article ?')) {
            return;
        }

        try {
            await DB.delete(id);
            alert('Article supprimé avec succès!');

            // Nettoyer l'affichage
            UI.elements.displayContent.innerHTML = '';
            UI.elements.searchResults.innerHTML = '';
            UI.disableActionButtons();
        } catch (error) {
            console.error('Erreur suppression:', error);
            alert('Erreur lors de la suppression de l\'article');
        }
    }
};

// Initialisation (avec defer, le DOM est garanti prêt)
App.init();
