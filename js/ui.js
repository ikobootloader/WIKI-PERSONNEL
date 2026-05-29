/**
 * Module de gestion de l'interface utilisateur
 * Gère le rendu et les interactions DOM avec Quill.js
 */

const UI = {
    elements: {
        // Recherche
        searchInput: null,
        searchResults: null,
        // Affichage
        displayPanel: null,
        displayContent: null,
        // Action
        actionPanel: null,
        titreInput: null,
        categorieInput: null,
        categorieSuggestions: null,
        sendButton: null,
        // Preview
        previewTitre: null,
        previewContent: null,
        // Menu
        modifierBtn: null,
        supprimerBtn: null
    },

    // Éditeur Quill
    quillEditor: null,

    /**
     * Initialise les références aux éléments DOM
     */
    initElements() {
        this.elements.searchInput = document.getElementById('rechercher');
        this.elements.searchResults = document.getElementById('containerTrouve');
        this.elements.displayPanel = document.getElementById('voletAfficher');
        this.elements.displayContent = document.getElementById('afficheResultat');
        this.elements.actionPanel = document.getElementById('voletAction');
        this.elements.titreInput = document.getElementById('titre');
        this.elements.categorieInput = document.getElementById('categorie');
        this.elements.categorieSuggestions = document.getElementById('survol');
        this.elements.sendButton = document.getElementById('envoyer');
        this.elements.previewTitre = document.getElementById('previewTitre');
        this.elements.previewContent = document.getElementById('previewContent');
        this.elements.modifierBtn = document.getElementById('modifierArticle');
        this.elements.supprimerBtn = document.getElementById('supprimerArticle');

        // Vérification des éléments critiques
        const criticalElements = [
            'searchInput', 'searchResults', 'displayPanel', 'displayContent',
            'actionPanel', 'titreInput', 'categorieInput',
            'sendButton', 'previewTitre', 'previewContent', 'modifierBtn', 'supprimerBtn'
        ];

        const missing = criticalElements.filter(key => !this.elements[key]);
        if (missing.length > 0) {
            console.error('Éléments DOM manquants:', missing);
            throw new Error(`Éléments DOM manquants: ${missing.join(', ')}`);
        }

        // Initialiser Quill
        this.initQuill();
    },

    /**
     * Initialise l'éditeur Quill
     */
    initQuill() {
        const toolbarOptions = [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            [{ 'align': [] }],
            ['link', 'image'],
            ['clean']
        ];

        this.quillEditor = new Quill('#editor', {
            theme: 'snow',
            modules: {
                toolbar: toolbarOptions
            },
            placeholder: 'Écrivez votre contenu ici...'
        });

        // Mise à jour de la prévisualisation en temps réel
        this.quillEditor.on('text-change', () => {
            this.updatePreview();
        });
    },

    /**
     * Met à jour la prévisualisation
     */
    updatePreview() {
        const titre = this.elements.titreInput.value || 'Sans titre';
        const contenu = this.getQuillContent();

        this.elements.previewTitre.textContent = titre;
        this.elements.previewContent.innerHTML = contenu;
    },

    /**
     * Récupère le contenu HTML de Quill
     * @returns {string}
     */
    getQuillContent() {
        return this.quillEditor.root.innerHTML;
    },

    /**
     * Définit le contenu HTML de Quill
     * @param {string} html
     */
    setQuillContent(html) {
        this.quillEditor.root.innerHTML = html || '';
    },

    /**
     * Vide le contenu de Quill
     */
    clearQuillContent() {
        this.quillEditor.setText('');
    },

    /**
     * Affiche les résultats de recherche
     * @param {Array} results - Résultats de DB.search()
     */
    renderSearchResults(results) {
        this.elements.searchResults.innerHTML = '';

        if (results.length === 0) {
            this.elements.searchResults.innerHTML = '<h3>Aucun résultat trouvé</h3>';
            return;
        }

        results.forEach(result => {
            const { article, matchTitre, matchTexte, matchCategorie } = result;
            const h3 = document.createElement('h3');
            h3.style.cursor = 'pointer';
            h3.onclick = () => App.displayArticle(article.id);

            const label = Data.getRelevanceLabel(result);
            const labelColor = (matchTitre && matchTexte && matchCategorie)
                ? 'rgba(61, 148, 255, 1)'
                : 'inherit';

            h3.innerHTML = `${article.titre}<br/><span style="font-size:11px;color:${labelColor};">${label}</span>`;

            this.elements.searchResults.appendChild(h3);
        });
    },

    /**
     * Affiche un article
     * @param {Object} article
     */
    renderArticle(article) {
        this.showDisplayPanel();
        this.elements.displayContent.innerHTML = '';

        const formatted = Data.formatForDisplay(article);

        // Titre
        const h3 = document.createElement('h3');
        h3.textContent = formatted.titre;
        this.elements.displayContent.appendChild(h3);

        // Texte
        const contentDiv = document.createElement('div');
        contentDiv.innerHTML = formatted.texte;
        this.elements.displayContent.appendChild(contentDiv);

        // Catégorie
        const catDiv = document.createElement('div');
        catDiv.id = 'afficheCategorie';
        catDiv.innerHTML = `<b>Catégorie: </b><u style='cursor:pointer;'>${formatted.categorie}</u>`;
        catDiv.querySelector('u').onclick = () => App.displayCategory(formatted.categorie);
        this.elements.displayContent.appendChild(catDiv);

        // Activer boutons modifier/supprimer
        this.enableActionButtons(article.id);
    },

    /**
     * Affiche le catalogue des catégories
     * @param {Array} categories - Résultat de DB.getCategories()
     */
    renderCatalog(categories) {
        this.showDisplayPanel();
        this.disableActionButtons();
        this.elements.displayContent.innerHTML = '';

        if (categories.length === 0) {
            this.elements.displayContent.innerHTML = 'Aucune entrée dans le catalogue';
            return;
        }

        categories.forEach(cat => {
            // Capsule flottante
            const capsule = document.createElement('div');
            capsule.className = 'flottant';

            const pad = document.createElement('div');
            pad.className = 'pad';

            // Titre catégorie
            const h3 = document.createElement('h3');
            h3.textContent = cat.nom;
            pad.appendChild(h3);

            // Articles de la catégorie
            cat.articles.forEach(article => {
                const h5 = document.createElement('h5');
                h5.className = 'catLinks';
                h5.style.cursor = 'pointer';
                h5.textContent = article.titre;
                h5.onclick = () => App.displayArticle(article.id);
                pad.appendChild(h5);
            });

            capsule.appendChild(pad);
            this.elements.displayContent.appendChild(capsule);
        });
    },

    /**
     * Affiche les articles d'une catégorie spécifique
     * @param {string} categoryName
     * @param {Array} articles
     */
    renderCategory(categoryName, articles) {
        this.showDisplayPanel();
        this.disableActionButtons();
        this.elements.displayContent.innerHTML = '';

        const h1 = document.createElement('h1');
        h1.textContent = `Catégorie : ${categoryName}`;
        this.elements.displayContent.appendChild(h1);

        articles.forEach(article => {
            const h3 = document.createElement('h3');
            h3.style.cursor = 'pointer';
            h3.style.textDecoration = 'underline';
            h3.textContent = article.titre;
            h3.onclick = () => App.displayArticle(article.id);
            this.elements.displayContent.appendChild(h3);
        });
    },

    /**
     * Affiche le formulaire d'ajout
     */
    showAddForm() {
        this.showActionPanel();
        this.clearForm();
        this.disableActionButtons();

        this.elements.sendButton.onclick = () => App.saveArticle(null);
    },

    /**
     * Affiche le formulaire de modification
     * @param {Object} article
     */
    showEditForm(article) {
        this.showActionPanel();

        this.elements.titreInput.value = article.titre;
        this.elements.categorieInput.value = article.categorie;
        this.setQuillContent(article.texte);

        // Mettre à jour la prévisualisation
        this.updatePreview();

        this.elements.sendButton.onclick = () => App.saveArticle(article.id);
    },

    /**
     * Affiche les suggestions de catégories
     * @param {Array} suggestions
     */
    renderCategorySuggestions(suggestions) {
        const listEl = document.getElementById('listeSurvol');
        listEl.innerHTML = '';

        if (suggestions.length === 0 || !this.elements.categorieInput.value.trim()) {
            this.elements.categorieSuggestions.style.display = 'none';
            return;
        }

        suggestions.forEach(cat => {
            const li = document.createElement('li');
            li.textContent = cat.nom;
            li.style.cursor = 'pointer';
            li.onclick = () => {
                this.elements.categorieInput.value = cat.nom;
                this.elements.categorieSuggestions.style.display = 'none';
            };
            listEl.appendChild(li);
        });

        this.elements.categorieSuggestions.style.display = 'block';
    },

    /**
     * Efface le formulaire
     */
    clearForm() {
        this.elements.titreInput.value = '';
        this.elements.categorieInput.value = '';
        this.clearQuillContent();
        this.elements.previewTitre.textContent = 'Prévisualisation';
        this.elements.previewContent.innerHTML = '';
    },

    /**
     * Affiche le panneau d'affichage
     */
    showDisplayPanel() {
        this.elements.actionPanel.style.display = 'none';
        this.elements.displayPanel.style.display = 'block';
    },

    /**
     * Affiche le panneau d'action
     */
    showActionPanel() {
        this.elements.displayPanel.style.display = 'none';
        this.elements.actionPanel.style.display = 'block';
    },

    /**
     * Active les boutons modifier/supprimer
     * @param {number} articleId
     */
    enableActionButtons(articleId) {
        this.elements.modifierBtn.style.color = 'rgba(85, 85, 85, 1)';
        this.elements.modifierBtn.onclick = () => App.editArticle(articleId);

        this.elements.supprimerBtn.style.color = 'rgba(85, 85, 85, 1)';
        this.elements.supprimerBtn.onclick = () => App.deleteArticle(articleId);
    },

    /**
     * Désactive les boutons modifier/supprimer
     */
    disableActionButtons() {
        this.elements.modifierBtn.style.color = 'rgba(184, 184, 184, 1)';
        this.elements.modifierBtn.onclick = null;

        this.elements.supprimerBtn.style.color = 'rgba(184, 184, 184, 1)';
        this.elements.supprimerBtn.onclick = null;
    }
};
