# language: fr
Fonctionnalité: Page d'accueil de la Squad
  En tant que membre d'une squad,
  Je veux voir les membres, les boards et leur activité,
  Afin de retrouver rapidement une rétrospective à rejoindre ou à créer.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que je suis sur la page d'accueil d'une squad

  Scénario: Affichage du nom de la squad et de ses membres
    Alors le nom de la squad s'affiche dans l'entête
    Et la liste des membres est visible

  Scénario: Boards triés du plus récent au plus ancien
    Étant donné que la squad contient le board "Rétro A" créé avant le board "Rétro B"
    Quand je recharge la page
    Alors les boards s'affichent dans l'ordre "Rétro B" puis "Rétro A"
    Et chaque board affiche sa date de création et une miniature ou un emplacement par défaut

  Scénario: Un membre connecté est indiqué en direct
    Étant donné que "Bob" est membre de la squad et connecté
    Alors le membre "Bob" est indiqué comme connecté

  Scénario: La pastille de présence indique les participants actifs sur un board
    Étant donné que la squad contient le board "Rétro Sprint"
    Et que "Bob" est membre de la squad et ouvre le board "Rétro Sprint"
    Quand je recharge la page
    Alors le board "Rétro Sprint" affiche une pastille de présence

  Scénario: Création d'un board depuis la page d'accueil
    Quand je clique sur "Créer un board"
    Et que je saisis le titre "Rétro Sprint 12" puis je valide
    Alors je suis redirigé vers le board "Rétro Sprint 12"
    Et le titre du board s'affiche en haut à gauche
