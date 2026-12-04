# language: fr
Fonctionnalité: Présence des participants sur le board
  En tant que participant d'un board,
  Je veux voir qui est connecté, où sont leurs curseurs et leurs objets,
  Afin de suivre l'attention du groupe.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board que j'ai créé

  Scénario: Les participants connectés sont affichés en haut à droite
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand je regarde en haut à droite de la fenêtre
    Alors je vois la liste des utilisateurs connectés représentée par leurs photos de profil

  Scénario: Le nom et le prénom s'affichent au survol d'une photo
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand je survole la photo de "Bob"
    Alors son nom et son prénom s'affichent

  Scénario: Un participant qui se déconnecte est grisé
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand "Bob" quitte le board
    Alors pour moi, la photo de "Bob" est grisée

  Scénario: Un clic sur une photo met en évidence les objets de cet utilisateur
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Et qu'un rectangle appartient à "Bob" sur le board
    Quand je clique sur la photo de "Bob"
    Alors les objets de "Bob" sont mis en évidence
    Et le reste du board est flouté et assombri
    Quand je clique sur la photo de "Bob"
    Alors la mise en évidence est annulée

  Scénario: Les curseurs des autres participants sont visibles en temps réel
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand "Bob" déplace sa souris sur le board
    Alors pour moi, le board affiche 1 curseur distant
