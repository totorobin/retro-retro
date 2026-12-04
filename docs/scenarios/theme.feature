# language: fr
Fonctionnalité: Thématisation et dark mode
  En tant qu'utilisateur,
  Je veux un thème clair ou sombre adapté à mes préférences,
  Afin de travailler confortablement, de jour comme de nuit.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que je suis sur la page d'accueil d'une squad

  Scénario: Activation du dark mode via le menu burger
    Quand j'ouvre le menu burger de l'entête
    Et je sélectionne "Dark Mode"
    Alors le thème sombre est actif

  Scénario: La préférence de thème est mémorisée après rechargement
    Quand j'ouvre le menu burger de l'entête
    Et je sélectionne "Dark Mode"
    Et je recharge la page
    Alors le thème sombre est actif
    Et la préférence "dark" est enregistrée dans le stockage local

  Scénario: Retour au thème clair via "Light Mode"
    Quand j'ouvre le menu burger de l'entête
    Et je sélectionne "Dark Mode"
    Et j'ouvre le menu burger de l'entête
    Et je sélectionne "Light Mode"
    Alors le thème clair est actif

  Scénario: Le thème suit automatiquement la préférence du navigateur
    Étant donné que le navigateur est en mode sombre
    Alors aucun thème forcé n'est appliqué
    Et le fond de page est sombre
