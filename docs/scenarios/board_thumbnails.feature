# language: fr
Fonctionnalité: Miniatures des boards sur la page d'accueil
  En tant que membre d'une squad,
  Je veux reconnaître chaque board par un aperçu de son contenu,
  Afin de retrouver rapidement la rétrospective recherchée.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board que j'ai créé

  Scénario: La miniature est générée à la sortie du board
    Et qu'un rectangle existe sur le board
    Quand je quitte le board via le menu burger
    Alors la miniature du board "Rétro Test" est enregistrée
    Et sur la page d'accueil, le board "Rétro Test" affiche sa miniature

  Scénario: Un emplacement par défaut s'affiche sans miniature
    Étant donné que la squad contient le board "Rétro Vide"
    Et que je suis sur la page d'accueil d'une squad
    Alors le board "Rétro Vide" affiche un emplacement par défaut

  Scénario: La miniature est mise à jour après 10 secondes d'inactivité
    Quand j'utilise l'outil de création de rectangle
    Et que je dessine un rectangle sur le board de 200 pixels de côté
    Et que j'attends 11 secondes
    Alors la miniature du board "Rétro Test" est enregistrée
    Quand je dessine un rectangle à côté sur le board de 120 pixels de côté
    Et que j'attends 11 secondes
    Alors la miniature du board "Rétro Test" est mise à jour
