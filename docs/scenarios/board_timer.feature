# language: fr
Fonctionnalité: Minuteur partagé du board
  En tant que propriétaire d'un board,
  Je veux lancer un minuteur visible par tous,
  Afin de cadrer le temps de chaque phase de la rétrospective.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board que j'ai créé
    Et que "Bob" est membre de la squad et ouvre le board "Rétro Test"

  Scénario: Créer un timer depuis le menu burger
    Quand j'ouvre le menu burger de l'entête
    Et je sélectionne "Créer un timer"
    Et que je configure un timer de 0 minute et 5 secondes
    Alors le minuteur est affiché en haut au centre du board

  Scénario: Le décompte est visible pour tous les participants
    Quand je crée un timer de 0 minute et 30 secondes
    Alors pour "Bob", le minuteur est affiché en haut au centre du board
    Et pour "Bob", les boutons de contrôle du minuteur ne sont pas visibles

  Scénario: Le timer affiche 00:00 à expiration
    Quand je crée un timer de 0 minute et 5 secondes
    Et que j'attends 6 secondes
    Alors le minuteur affiche "00:00"

  Scénario: Le propriétaire met en pause, reprend et arrête le timer
    Quand je crée un timer de 0 minute et 30 secondes
    Et que je mets le minuteur en pause
    Alors le minuteur est en pause
    Quand je reprends le minuteur
    Alors le minuteur est en cours
    Quand j'arrête le minuteur
    Alors le minuteur disparaît pour tous les participants
