// Types de Kit Légal Web — bandeau de consentement aux cookies
// https://github.com/nassih38/kit-legal-web

declare const KitConsent: KitConsent.KitConsentApi;

declare namespace KitConsent {
  interface KitConsentCategorie {
    /** Identifiant utilisé dans data-consent="…" (ex. "mesure-audience"). */
    id: string;
    /** Nom affiché dans le bandeau (ex. "Mesure d'audience"). */
    nom: string;
    /** Explication affichée dans « Personnaliser ». */
    description?: string;
    /** Préfixes des cookies à supprimer si l'utilisateur refuse (ex. ["_ga"]). */
    cookies?: string[];
    /**
     * Signaux du Google Consent Mode v2 accordés quand la catégorie est acceptée
     * (ex. ["analytics_storage"] ou ["ad_storage", "ad_user_data", "ad_personalization"]).
     */
    google?: GoogleConsentType[];
  }

  interface KitConsentConfig {
    /** Catégories soumises au consentement. Sans catégorie, rien ne s'affiche. */
    categories: KitConsentCategorie[];
    /** Langue des textes par défaut : "fr" (par défaut) ou "en". */
    langue?: 'fr' | 'en';
    /** Nom du site, utilisé dans le texte du bandeau. */
    nomSite?: string;
    /** Adresse de la politique de confidentialité (lien « En savoir plus »). */
    politiqueUrl?: string;
    /** Couleur principale des boutons (par défaut #1f3fbf). */
    couleur?: string;
    /** Durée de conservation du choix, en jours (par défaut 182, soit environ 6 mois). */
    dureeJours?: number;
    /** Clé de stockage dans localStorage (par défaut "kit-consent"). */
    cleStockage?: string;
    /** Afficher le bouton flottant « Cookies » après le choix (par défaut true). */
    boutonFlottant?: boolean;
    /** Texte du bouton flottant. */
    texteBouton?: string;
    /** Titre du bandeau, à la place du texte par défaut. */
    titre?: string;
    /** Texte du bandeau, à la place du texte par défaut. */
    texte?: string;
  }

  type GoogleConsentType =
    | 'ad_storage'
    | 'ad_user_data'
    | 'ad_personalization'
    | 'analytics_storage'
    | 'functionality_storage'
    | 'personalization_storage'
    | 'security_storage';

  type KitConsentChoix = Record<string, boolean>;

  interface KitConsentApi {
    /** Lance le bandeau (installation npm). Un second appel remplace la configuration. */
    init(config: KitConsentConfig): void;
    /** Ouvre le panneau « Personnaliser mes choix ». */
    ouvrir(): void;
    /** Choix enregistrés, ou null si le visiteur n'a pas encore choisi. */
    choix(): KitConsentChoix | null;
    /** true si la catégorie a été acceptée. */
    accepte(id: string): boolean;
    /** Efface le choix et recharge la page. */
    reinitialiser(): void;
    /** Version de la bibliothèque. */
    readonly version: string;
    /** false pendant un rendu côté serveur (l'API ne fait alors rien). */
    readonly dansNavigateur: boolean;
  }
}

export = KitConsent;


declare global {
  interface Window {
    dataLayer?: unknown[];
    KitConsent?: KitConsent.KitConsentApi;
    KitConsentConfig?: KitConsent.KitConsentConfig;
  }
  interface DocumentEventMap {
    'kitconsent:change': CustomEvent<{ choix: KitConsent.KitConsentChoix }>;
  }
}
