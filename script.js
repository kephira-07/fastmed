// Configuration Gemini - REMPLACE PAR TA CLÉ API
const GEMINI_API_KEY = "AIzaSyAALh9xZhze7UahHEwy2FLJdkG_W49qlYY";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent?key=${GEMINI_API_KEY}`;

// Données des médicaments
const medicaments = [
    {
        id: 1,
        nom: "DOLIPRANE 1000mg",
        forme: "Comprimé",
        labo: "Sanofi",
        prix: "1.500 FCFA",
        icon: "💊"
    },
    {
        id: 2,
        nom: "EFFERALGAN 500mg",
        forme: "Comprimé effervescent",
        labo: "UPSA",
        prix: "2.000 FCFA",
        icon: "🫧"
    },
    {
        id: 3,
        nom: "ADVIL 400mg",
        forme: "Comprimé enrobé",
        labo: "Pfizer",
        prix: "1.800 FCFA",
        icon: "🔴"
    },
    {
        id: 4,
        nom: "SPASFON",
        forme: "Comprimé",
        labo: "Teva",
        prix: "2.500 FCFA",
        icon: "🌀"
    },
    {
        id: 5,
        nom: "DAFALGAN 1000mg",
        forme: "Comprimé",
        labo: "BMS",
        prix: "1.600 FCFA",
        icon: "💊"
    },
    {
        id: 6,
        nom: "IBUPROFENE 400mg",
        forme: "Comprimé",
        labo: "Générique",
        prix: "1.200 FCFA",
        icon: "🔵"
    }
];

// Panier
let cart = [];

// État de l'application
let currentSection = 'accueil';

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

async function initApp() {
    // Simuler le chargement
    setTimeout(() => {
        document.getElementById('loadingScreen').classList.add('hidden');
        initMedicamentsGrid();
        initEventListeners();
        initScrollAnimations();
        checkMobileDevice();
        
        // Afficher la section d'accueil par défaut
        showSection('accueil');
    }, 2000);
}

// Initialiser la grille des médicaments
function initMedicamentsGrid() {
    const grid = document.getElementById('medicamentsGrid');
    if (!grid) return;
    
    grid.innerHTML = medicaments.map(med => `
        <div class="medicament-card fade-in">
            <div class="medicament-icon">${med.icon}</div>
            <h3 class="medicament-name">${med.nom}</h3>
            <p class="medicament-details">${med.forme} • ${med.labo}</p>
            <div class="medicament-price">${med.prix}</div>
            <button class="btn btn-primary" onclick="addToCart(${med.id})">
                <i class="fas fa-cart-plus"></i>
                Ajouter au panier
            </button>
        </div>
    `).join('');
}

// Gestion des sections
function showSection(sectionId) {
    // Cacher toutes les sections
    document.querySelectorAll('section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Afficher la section demandée
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';
        currentSection = sectionId;
        
        // Scroll vers le haut
        window.scrollTo(0, 0);
        
        // Mettre à jour l'affichage si c'est le panier
        if (sectionId === 'panier') {
            updatePanierDisplay();
        }
    }
}

// Gestion du panier
function updatePanierDisplay() {
    const panierVide = document.getElementById('panierVide');
    const panierItems = document.getElementById('panierItems');
    const sousTotalElem = document.getElementById('sousTotal');
    const totalPanierElem = document.getElementById('totalPanier');
    
    if (cart.length === 0) {
        panierVide.style.display = 'block';
        panierItems.style.display = 'none';
    } else {
        panierVide.style.display = 'none';
        panierItems.style.display = 'block';
        
        // Calculer le total
        let sousTotal = 0;
        cart.forEach(item => {
            const prix = parseInt(item.prix.replace(/\D/g, ''));
            sousTotal += prix * (item.quantite || 1);
        });
        
        const total = sousTotal + 500; // Frais de service
        
        sousTotalElem.textContent = `${sousTotal.toLocaleString()} FCFA`;
        totalPanierElem.textContent = `${total.toLocaleString()} FCFA`;
        
        // Afficher les items
        panierItems.innerHTML = cart.map((item, index) => `
            <div class="panier-item">
                <div class="item-image">${item.icon}</div>
                <div class="item-details">
                    <div class="item-name">${item.nom}</div>
                    <div class="item-info">${item.forme} • ${item.labo}</div>
                    <div class="item-price">${item.prix}</div>
                    <div class="item-quantity">
                        <button class="quantity-btn" onclick="decreaseQuantity(${index})">-</button>
                        <span class="quantity-value">${item.quantite || 1}</span>
                        <button class="quantity-btn" onclick="increaseQuantity(${index})">+</button>
                    </div>
                </div>
                <button class="item-remove" onclick="removeFromCart(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }
    
    updateCartCount();
    updateSuggestions();
}

function addToCart(medicamentId) {
    const medicament = medicaments.find(m => m.id === medicamentId);
    if (medicament) {
        // Vérifier si le médicament est déjà dans le panier
        const existingItem = cart.find(item => item.id === medicamentId);
        if (existingItem) {
            existingItem.quantite = (existingItem.quantite || 1) + 1;
        } else {
            cart.push({
                ...medicament,
                quantite: 1
            });
        }
        
        updatePanierDisplay();
        
        // Animation de feedback
        showNotification(`${medicament.nom} ajouté au panier !`, 'success');
        
        // Animation du bouton
        const btn = event.target.closest('.btn');
        if (btn) {
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Ajouté !';
            btn.style.background = 'var(--primary-green)';
            
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.background = '';
            }, 2000);
        }
    }
}

function increaseQuantity(index) {
    if (!cart[index].quantite) {
        cart[index].quantite = 1;
    }
    cart[index].quantite++;
    updatePanierDisplay();
    showNotification('Quantité augmentée', 'info');
}

function decreaseQuantity(index) {
    if (cart[index].quantite && cart[index].quantite > 1) {
        cart[index].quantite--;
        updatePanierDisplay();
        showNotification('Quantité diminuée', 'info');
    } else {
        removeFromCart(index);
    }
}

function removeFromCart(index) {
    const medicamentName = cart[index].nom;
    cart.splice(index, 1);
    updatePanierDisplay();
    showNotification(`${medicamentName} retiré du panier`, 'warning');
}

function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((total, item) => total + (item.quantite || 1), 0);
    cartCount.textContent = totalItems;
}

function updateSuggestions() {
    const suggestionsGrid = document.getElementById('suggestionsGrid');
    if (!suggestionsGrid) return;
    
    // Médicaments suggérés (exclure ceux déjà dans le panier)
    const suggestions = medicaments
        .filter(med => !cart.some(item => item.id === med.id))
        .slice(0, 4);
    
    if (suggestions.length > 0) {
        suggestionsGrid.innerHTML = suggestions.map(med => `
            <div class="suggestion-item" onclick="addToCart(${med.id})">
                <div class="suggestion-icon">${med.icon}</div>
                <div class="suggestion-name">${med.nom}</div>
                <div class="suggestion-price">${med.prix}</div>
            </div>
        `).join('');
    } else {
        suggestionsGrid.innerHTML = '<p style="text-align: center; color: var(--gray); grid-column: 1 / -1;">Aucune suggestion pour le moment</p>';
    }
}

// Checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Votre panier est vide !', 'error');
        return;
    }
    
    // Mettre à jour le récapitulatif du checkout
    const checkoutItems = document.getElementById('checkoutItems');
    const checkoutTotal = document.getElementById('checkoutTotal');
    
    let sousTotal = 0;
    checkoutItems.innerHTML = cart.map(item => {
        const prix = parseInt(item.prix.replace(/\D/g, ''));
        const quantite = item.quantite || 1;
        sousTotal += prix * quantite;
        
        return `
            <div class="checkout-item">
                <span>${item.nom} x${quantite}</span>
                <span>${(prix * quantite).toLocaleString()} FCFA</span>
            </div>
        `;
    }).join('');
    
    const total = sousTotal + 500;
    checkoutTotal.textContent = `${total.toLocaleString()} FCFA`;
    
    // Ouvrir le modal
    document.getElementById('checkoutModal').style.display = 'block';
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').style.display = 'none';
}

function processPayment() {
    const nomComplet = document.getElementById('nomComplet').value;
    const telephone = document.getElementById('telephone').value;
    const adresse = document.getElementById('adresse').value;
    
    if (!nomComplet || !telephone || !adresse) {
        showNotification('Veuillez remplir tous les champs obligatoires', 'error');
        return;
    }
    
    // Simulation de paiement
    showNotification('Paiement en cours...', 'info');
    
    setTimeout(() => {
        showNotification(`Commande confirmée ! Livraison à ${adresse}`, 'success');
        
        // Réinitialiser le panier
        cart = [];
        updatePanierDisplay();
        closeCheckoutModal();
        showSection('medicaments');
        
        // Réinitialiser le formulaire
        document.getElementById('nomComplet').value = '';
        document.getElementById('telephone').value = '';
        document.getElementById('adresse').value = '';
        document.getElementById('pharmacie').value = '';
    }, 2000);
}

// Modals
function openSearchModal() {
    document.getElementById('searchModal').style.display = 'block';
    document.getElementById('modalSearchInput').focus();
}

function closeSearchModal() {
    document.getElementById('searchModal').style.display = 'none';
}

function openCameraModal() {
    document.getElementById('cameraModal').style.display = 'block';
}

function closeCameraModal() {
    document.getElementById('cameraModal').style.display = 'none';
}

function triggerCamera() {
    document.getElementById('cameraInput').click();
}

// Recherche
function searchMedicament() {
    const searchTerm = document.getElementById('modalSearchInput').value.trim();
    if (searchTerm) {
        showNotification(`Recherche pour: "${searchTerm}"`, 'info');
        closeSearchModal();
        showSection('medicaments');
        
        // Ici tu intégreras la vraie recherche avec ton backend
    }
}

// Gestion de l'upload d'image (Gemini AI)
async function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const preview = document.getElementById('cameraPreview');
    preview.innerHTML = '<p style="text-align: center; color: var(--gray);">Analyse de l\'image en cours...</p>';

    try {
        // Analyser l'image avec Gemini
        const medicamentName = await analyzeImageWithGemini(file);
        
        // Afficher le résultat
        preview.innerHTML = `
            <div style="text-align: center; padding: 1rem;">
                <p style="color: var(--primary-green); font-weight: bold; margin-bottom: 1rem;">
                    Médicament détecté: ${medicamentName}
                </p>
                <button class="btn btn-primary" onclick="searchDetectedMedicament('${medicamentName}')">
                    Rechercher ce médicament
                </button>
            </div>
        `;
    } catch (error) {
        console.error('Erreur:', error);
        preview.innerHTML = '<p style="color: var(--primary-red); text-align: center;">Erreur lors de l\'analyse de l\'image</p>';
    }
}

// Analyse d'image avec Gemini
async function analyzeImageWithGemini(imageFile) {
    // Convertir l'image en base64
    const base64Image = await fileToBase64(imageFile);
    
    const requestBody = {
        contents: [{
            parts: [
                {
                    text: "Extrait le nom du médicament de cette photo. Réponds UNIQUEMENT avec le nom du médicament, sans commentaires. Si tu ne peux pas lire, réponds 'Non reconnu'."
                },
                {
                    inline_data: {
                        mime_type: imageFile.type,
                        data: base64Image.split(',')[1]
                    }
                }
            ]
        }]
    };

    const response = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        throw new Error(`Erreur API: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.candidates && data.candidates[0].content.parts[0].text) {
        return data.candidates[0].content.parts[0].text.trim();
    } else {
        throw new Error("Aucun texte détecté");
    }
}

// Conversion fichier en base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

// Recherche du médicament détecté
function searchDetectedMedicament(medicamentName) {
    document.getElementById('modalSearchInput').value = medicamentName;
    closeCameraModal();
    openSearchModal();
}

// Événements
function initEventListeners() {
    // Menu mobile
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // Bouton panier
    const cartButton = document.getElementById('cartButton');
    if (cartButton) {
        cartButton.addEventListener('click', () => {
            showSection('panier');
        });
    }
    
    // Recherche dans la barre principale
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                openSearchModal();
            }
        });
    }
    
    // Recherche dans la modal
    const modalSearchInput = document.getElementById('modalSearchInput');
    if (modalSearchInput) {
        modalSearchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchMedicament();
            }
        });
    }
    
    // Gestion de la caméra
    const cameraInput = document.getElementById('cameraInput');
    if (cameraInput) {
        cameraInput.addEventListener('change', handleImageUpload);
    }
    
    // Back to top
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
        
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    // Header scroll effect
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }
    
    // Fermer les modals en cliquant à l'extérieur
    window.addEventListener('click', function(event) {
        const searchModal = document.getElementById('searchModal');
        const cameraModal = document.getElementById('cameraModal');
        const checkoutModal = document.getElementById('checkoutModal');
        
        if (event.target === searchModal) closeSearchModal();
        if (event.target === cameraModal) closeCameraModal();
        if (event.target === checkoutModal) closeCheckoutModal();
    });
}

// Animations au scroll
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { 
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right').forEach(el => {
        observer.observe(el);
    });
}

// Vérification du mobile et ajustements
function checkMobileDevice() {
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
        document.body.classList.add('mobile-device');
    }
}

// Notifications
function showNotification(message, type = 'info') {
    // Créer la notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Styles de notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: var(--shadow-lg);
        z-index: 3000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // Animation d'entrée
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function getNotificationColor(type) {
    const colors = {
        success: 'var(--primary-green)',
        error: 'var(--primary-red)',
        warning: 'var(--gold)',
        info: 'var(--primary-green)'
    };
    return colors[type] || 'var(--primary-green)';
}

// Redimensionnement
window.addEventListener('resize', checkMobileDevice);

// Gestion des liens de navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetSection = this.getAttribute('href').substring(1);
        showSection(targetSection);
        
        // Fermer le menu mobile si ouvert
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const navMenu = document.querySelector('.nav-menu');
        if (mobileMenuBtn && navMenu) {
            mobileMenuBtn.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
});

// Lien footer
document.querySelectorAll('.footer-section a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetSection = this.getAttribute('href').substring(1);
        showSection(targetSection);
    });
});