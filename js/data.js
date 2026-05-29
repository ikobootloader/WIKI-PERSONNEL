/**
 * Module de gestion et validation des données
 * Sanitisation, validation et formatage
 */

const Data = {
    /**
     * Nettoie le texte HTML pour éviter les injections
     * Convertit les caractères spéciaux en entités HTML
     * @param {string} text
     * @returns {string}
     */
    sanitizeHTML(text) {
        const map = {
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '/': '&#x2F;'
        };
        return text.replace(/[<>"'\/]/g, char => map[char]);
    },

    /**
     * Restaure les balises HTML autorisées
     * Préserve le formatage utilisateur (gras, italique, liens, etc.)
     * @param {string} text
     * @returns {string}
     */
    restoreHTML(text) {
        // Balises autorisées pour le formatage
        const allowedTags = ['b', 'i', 'u', 'div', 'br', 'a', 'img', 'span'];
        let result = text;

        // Restaurer les balises autorisées
        allowedTags.forEach(tag => {
            const openRegex = new RegExp(`&lt;${tag}(.*?)&gt;`, 'gi');
            const closeRegex = new RegExp(`&lt;/${tag}&gt;`, 'gi');

            result = result.replace(openRegex, `<${tag}$1>`);
            result = result.replace(closeRegex, `</${tag}>`);
        });

        return result;
    },

    /**
     * Prépare le texte pour l'enregistrement
     * Quill génère directement du HTML, pas de transformation nécessaire
     * @param {string} text
     * @returns {string}
     */
    prepareForStorage(text) {
        return text;
    },

    /**
     * Vérifie si le contenu Quill est vide
     * Quill génère <p><br></p> pour un éditeur vide
     * @param {string} html
     * @returns {boolean}
     */
    isQuillEmpty(html) {
        if (!html) return true;
        const stripped = html.replace(/<[^>]*>/g, '').trim();
        return stripped === '';
    },

    /**
     * Valide un article avant enregistrement
     * @param {Object} article
     * @returns {Object} {valid: boolean, errors: Array}
     */
    validate(article) {
        const errors = [];

        if (!article.titre || article.titre.trim() === '') {
            errors.push('Le titre est obligatoire');
        }

        if (!article.texte || this.isQuillEmpty(article.texte)) {
            errors.push('Le contenu est obligatoire');
        }

        if (article.titre && article.titre.length > 200) {
            errors.push('Le titre ne peut pas dépasser 200 caractères');
        }

        return {
            valid: errors.length === 0,
            errors
        };
    },

    /**
     * Formate un article pour l'affichage
     * Quill génère du HTML standard, pas de transformation nécessaire
     * @param {Object} article
     * @returns {Object}
     */
    formatForDisplay(article) {
        return article;
    },

    /**
     * Extrait les catégories suggérées en fonction de la saisie
     * @param {Array} allCategories - Toutes les catégories existantes
     * @param {string} input - Saisie utilisateur
     * @returns {Array} Catégories correspondantes
     */
    suggestCategories(allCategories, input) {
        if (!input || input.trim() === '') return [];

        const lowerInput = input.toLowerCase().trim();

        return allCategories
            .filter(cat => cat.nom.toLowerCase().includes(lowerInput))
            .sort((a, b) => a.nom.localeCompare(b.nom))
            .slice(0, 10); // Limiter à 10 suggestions
    },

    /**
     * Génère un libellé de pertinence pour les résultats de recherche
     * @param {Object} searchResult
     * @returns {string}
     */
    getRelevanceLabel(searchResult) {
        const { matchTitre, matchTexte, matchCategorie } = searchResult;

        if (matchTitre && matchTexte && matchCategorie) {
            return '(trouvé dans titre, contenu et catégorie)';
        } else if (matchTitre && matchTexte) {
            return '(trouvé dans titre et contenu)';
        } else if (matchTitre && matchCategorie) {
            return '(trouvé dans titre et catégorie)';
        } else if (matchTexte && matchCategorie) {
            return '(trouvé dans contenu et catégorie)';
        } else if (matchTitre) {
            return '(trouvé uniquement dans le titre)';
        } else if (matchTexte) {
            return '(trouvé uniquement dans le contenu)';
        } else if (matchCategorie) {
            return '(trouvé uniquement dans la catégorie)';
        }
        return '';
    }
};
