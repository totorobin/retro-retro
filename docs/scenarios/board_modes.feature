# language: fr
Fonctionnalité: Modes Création et Présentation du board
  En tant que propriétaire d'un board,
  Je veux basculer entre le mode Création et le mode Présentation,
  Afin d'adapter le board et les outils à la phase de la rétrospective.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board que j'ai créé

  Scénario: Le switch de mode n'est visible que pour le propriétaire
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Alors le switch de mode est visible
    Et pour "Bob", le switch de mode n'est pas visible

  Scénario: Passage en mode Présentation par le propriétaire
    Quand je passe le board en mode "Présentation" via le switch en haut au centre
    Alors le mode du board est "Présentation"
    Et le mode "presentation" est enregistré en base pour le board

  Scénario: Retour en mode Création (le passage est réversible)
    Quand je passe le board en mode "Présentation" via le switch en haut au centre
    Et je passe le board en mode "Création" via le switch en haut au centre
    Alors le mode du board est "Création"
    Et le mode "creation" est enregistré en base pour le board

  Scénario: Le mode change en temps réel pour les participants
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand je passe le board en mode "Présentation" via le switch en haut au centre
    Alors pour "Bob", le mode du board est "Présentation"

  Scénario: Le mode est restauré à la réouverture du board
    Quand je passe le board en mode "Présentation" via le switch en haut au centre
    Et je recharge la page
    Alors le mode du board est "Présentation"

  Scénario: La barre d'outils affiche les outils du mode actif
    Alors la barre d'outils affiche les outils du mode Création
    Quand je passe le board en mode "Présentation" via le switch en haut au centre
    Alors la barre d'outils affiche les outils du mode Présentation

  Scénario: Le switch "Tout dévoiler" n'est visible qu'en mode Présentation
    Alors le bouton "Tout dévoiler" n'est pas visible
    Quand je passe le board en mode "Présentation" via le switch en haut au centre
    Alors le bouton "Tout dévoiler" est visible
