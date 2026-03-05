import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: 'Agora',
      tagline: 'The European Public Square',
      nav: {
        home: 'Home',
        explore: 'Explore',
        notifications: 'Notifications',
        profile: 'Profile',
        settings: 'Settings',
        login: 'Log in',
        register: 'Join Agora',
      },
      post: {
        placeholder: "What's happening in Europe?",
        submit: 'Post',
        like: 'Like',
        repost: 'Repost',
        reply: 'Reply',
        delete: 'Delete',
        share: 'Share',
        characters: 'characters remaining',
      },
      auth: {
        login: 'Log in',
        register: 'Create account',
        email: 'Email',
        password: 'Password',
        username: 'Username',
        displayName: 'Display name',
        confirmPassword: 'Confirm password',
        forgotPassword: 'Forgot password?',
        noAccount: "Don't have an account?",
        hasAccount: 'Already have an account?',
        gdprConsent: 'I agree to the Privacy Policy and consent to the processing of my data in accordance with GDPR',
        loginSuccess: 'Welcome back!',
      },
      profile: {
        follow: 'Follow',
        unfollow: 'Unfollow',
        followers: 'Followers',
        following: 'Following',
        posts: 'Posts',
        joinedOn: 'Joined',
        editProfile: 'Edit profile',
      },
      explore: {
        trending: 'Trending in Europe',
        search: 'Search Agora',
        searchPosts: 'Posts',
        searchPeople: 'People',
      },
      settings: {
        title: 'Settings',
        account: 'Account',
        privacy: 'Privacy & GDPR',
        language: 'Language',
        exportData: 'Export my data',
        deleteAccount: 'Delete account',
        gdprInfo: 'Your data rights under GDPR',
        languages: {
          en: 'English',
          de: 'Deutsch',
          fr: 'Français',
          es: 'Español',
          it: 'Italiano',
          pl: 'Polski',
          nl: 'Nederlands',
          pt: 'Português',
        }
      },
      notifications: {
        title: 'Notifications',
        markRead: 'Mark all as read',
        types: {
          like: 'liked your post',
          repost: 'reposted your post',
          follow: 'followed you',
          reply: 'replied to your post',
          mention: 'mentioned you',
        }
      },
      gdpr: {
        title: 'Your Data Rights',
        subtitle: 'Agora is fully GDPR compliant. Here are your rights:',
        rights: {
          access: 'Right to access your data',
          portability: 'Right to data portability',
          erasure: 'Right to erasure ("right to be forgotten")',
          rectification: 'Right to rectification',
          restriction: 'Right to restriction of processing',
          object: 'Right to object',
        },
        exportTitle: 'Export your data',
        exportDesc: 'Download all your personal data as a JSON file (Article 20)',
        exportBtn: 'Download my data',
        deleteTitle: 'Delete your account',
        deleteDesc: 'Permanently delete your account and all associated data (Article 17)',
        deleteBtn: 'Delete my account',
        dsaNotice: 'This platform complies with the EU Digital Services Act (DSA)',
      },
      common: {
        loading: 'Loading...',
        error: 'Something went wrong',
        retry: 'Try again',
        cancel: 'Cancel',
        save: 'Save',
        confirm: 'Confirm',
        back: 'Back',
        noResults: 'No results found',
        followersCount: '{{count}} followers',
      }
    }
  },
  de: {
    translation: {
      appName: 'Agora',
      tagline: 'Der Europäische Öffentliche Platz',
      nav: {
        home: 'Startseite',
        explore: 'Erkunden',
        notifications: 'Benachrichtigungen',
        profile: 'Profil',
        settings: 'Einstellungen',
        login: 'Anmelden',
        register: 'Agora beitreten',
      },
      post: {
        placeholder: 'Was passiert in Europa?',
        submit: 'Posten',
        like: 'Gefällt mir',
        repost: 'Reposten',
        reply: 'Antworten',
        delete: 'Löschen',
        share: 'Teilen',
        characters: 'Zeichen übrig',
      },
      auth: {
        login: 'Anmelden',
        register: 'Konto erstellen',
        email: 'E-Mail',
        password: 'Passwort',
        username: 'Benutzername',
        displayName: 'Anzeigename',
        gdprConsent: 'Ich stimme der Datenschutzerklärung zu und willige in die Verarbeitung meiner Daten gemäß DSGVO ein',
      },
      profile: {
        follow: 'Folgen',
        unfollow: 'Entfolgen',
        followers: 'Follower',
        following: 'Folgt',
        posts: 'Beiträge',
        joinedOn: 'Beigetreten',
        editProfile: 'Profil bearbeiten',
      },
      common: {
        loading: 'Laden...',
        error: 'Etwas ist schief gelaufen',
        cancel: 'Abbrechen',
        save: 'Speichern',
        back: 'Zurück',
      }
    }
  },
  fr: {
    translation: {
      appName: 'Agora',
      tagline: "La Place Publique Européenne",
      nav: {
        home: 'Accueil',
        explore: 'Explorer',
        notifications: 'Notifications',
        profile: 'Profil',
        settings: 'Paramètres',
        login: 'Connexion',
        register: "Rejoindre Agora",
      },
      post: {
        placeholder: "Que se passe-t-il en Europe ?",
        submit: 'Publier',
        like: 'Aimer',
        repost: 'Repartager',
        reply: 'Répondre',
        delete: 'Supprimer',
        share: 'Partager',
        characters: 'caractères restants',
      },
      auth: {
        login: 'Connexion',
        register: 'Créer un compte',
        email: 'E-mail',
        password: 'Mot de passe',
        username: "Nom d'utilisateur",
        displayName: "Nom d'affichage",
        gdprConsent: "J'accepte la Politique de confidentialité et consens au traitement de mes données conformément au RGPD",
      },
      profile: {
        follow: 'Suivre',
        unfollow: 'Ne plus suivre',
        followers: 'Abonnés',
        following: 'Abonnements',
        posts: 'Publications',
        joinedOn: 'Rejoint le',
        editProfile: 'Modifier le profil',
      },
      common: {
        loading: 'Chargement...',
        error: "Une erreur s'est produite",
        cancel: 'Annuler',
        save: 'Enregistrer',
        back: 'Retour',
      }
    }
  },
  es: {
    translation: {
      appName: 'Agora',
      tagline: 'La Plaza Pública Europea',
      nav: {
        home: 'Inicio',
        explore: 'Explorar',
        notifications: 'Notificaciones',
        profile: 'Perfil',
        settings: 'Configuración',
        login: 'Iniciar sesión',
        register: 'Unirse a Agora',
      },
      post: {
        placeholder: '¿Qué está pasando en Europa?',
        submit: 'Publicar',
        like: 'Me gusta',
        repost: 'Repostear',
        reply: 'Responder',
        delete: 'Eliminar',
        share: 'Compartir',
        characters: 'caracteres restantes',
      },
      auth: {
        login: 'Iniciar sesión',
        register: 'Crear cuenta',
        email: 'Correo electrónico',
        password: 'Contraseña',
        username: 'Nombre de usuario',
        displayName: 'Nombre visible',
        gdprConsent: 'Acepto la Política de privacidad y consiento el tratamiento de mis datos conforme al RGPD',
      },
      profile: {
        follow: 'Seguir',
        unfollow: 'Dejar de seguir',
        followers: 'Seguidores',
        following: 'Siguiendo',
        posts: 'Publicaciones',
        joinedOn: 'Unido el',
        editProfile: 'Editar perfil',
      },
      common: {
        loading: 'Cargando...',
        error: 'Algo salió mal',
        cancel: 'Cancelar',
        save: 'Guardar',
        back: 'Volver',
      }
    }
  },
  it: {
    translation: {
      appName: 'Agora',
      tagline: 'La Piazza Pubblica Europea',
      nav: {
        home: 'Home',
        explore: 'Esplora',
        notifications: 'Notifiche',
        profile: 'Profilo',
        settings: 'Impostazioni',
        login: 'Accedi',
        register: 'Unisciti ad Agora',
      },
      post: {
        placeholder: "Cosa sta succedendo in Europa?",
        submit: 'Pubblica',
        like: 'Mi piace',
        repost: 'Ripubblica',
        reply: 'Rispondi',
        delete: 'Elimina',
        share: 'Condividi',
        characters: 'caratteri rimasti',
      },
      auth: {
        login: 'Accedi',
        register: 'Crea account',
        email: 'Email',
        password: 'Password',
        username: 'Nome utente',
        displayName: 'Nome visualizzato',
        gdprConsent: 'Accetto la Privacy Policy e acconsento al trattamento dei miei dati in conformità con il GDPR',
      },
      profile: {
        follow: 'Segui',
        unfollow: 'Non seguire più',
        followers: 'Follower',
        following: 'Seguiti',
        posts: 'Post',
        joinedOn: 'Iscritto il',
        editProfile: 'Modifica profilo',
      },
      common: {
        loading: 'Caricamento...',
        error: 'Qualcosa è andato storto',
        cancel: 'Annulla',
        save: 'Salva',
        back: 'Indietro',
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('agora_language') || navigator.language.split('-')[0] || 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false }
  });

export default i18n;
