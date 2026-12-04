# language: fr
Fonctionnalité: Pastilles et tampons en mode Présentation
  En tant que participant d'une rétrospective,
  Je veux poser des pastilles (avatars, smileys, symboles) sur le board,
  Afin de réagir visuellement aux idées des autres.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board en mode "Présentation"
    Et que "Bob" est membre de la squad et ouvre le board "Rétro Test"

  Scénario: Trois boutons distincts dans la barre d'outils
    Alors la barre d'outils propose les boutons Avatars, Smileys et Symboles

  Scénario: Le popup Avatars affiche les participants connectés
    Quand je clique sur le bouton Avatars
    Alors le popup affiche 2 avatars

  Scénario: Poser la pastille d'un avatar à l'endroit cliqué
    Quand je clique sur le bouton Avatars
    Et que je sélectionne mon avatar
    Et que je clique sur le board
    Alors une pastille avatar est affichée à l'endroit cliqué
    Et pour "Bob", le board compte 1 élément

  Scénario: Le popup Smileys propose au moins 24 emoji
    Quand je clique sur le bouton Smileys
    Alors le popup Smileys propose au moins 24 emoji

  Scénario: Poser un smiley sur le board
    Quand je clique sur le bouton Smileys
    Et que je sélectionne "👍"
    Et que je clique sur le board
    Alors une pastille "👍" de type "emoji" est enregistrée en base de données

  Scénario: Le popup Symboles propose au moins 20 symboles
    Quand je clique sur le bouton Symboles
    Alors le popup Symboles propose au moins 20 symboles

  Scénario: Poser un symbole sur le board
    Quand je clique sur le bouton Symboles
    Et que je sélectionne "✓"
    Et que je clique sur le board
    Alors une pastille "✓" de type "symbol" est enregistrée en base de données

  Scénario: La touche Échap annule l'outil sans poser de pastille
    Quand je clique sur le bouton Smileys
    Et que je sélectionne "👍"
    Et que j'appuie sur Échap
    Et que je clique sur le board
    Alors aucune pastille n'est posée sur le board
