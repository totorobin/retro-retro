# language: fr
Fonctionnalité: Partage d'un board par lien d'invitation
  En tant que participant d'un board,
  Je veux générer un lien de partage et le copier,
  Afin d'inviter mes collègues à rejoindre la rétrospective.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board existant "Rétro Partage"

  Scénario: Génération d'un lien de partage depuis le menu burger
    Quand j'ouvre le menu burger de l'entête
    Et je sélectionne "Générer un lien de partage"
    Alors la modale de partage affiche une URL contenant l'identifiant du board

  Scénario: Le bouton Copier place l'URL dans le presse-papier
    Quand j'ouvre le menu burger de l'entête
    Et je sélectionne "Générer un lien de partage"
    Et je clique sur le bouton Copier
    Alors l'URL est copiée dans le presse-papier
    Et le bouton affiche "Copié !"

  Scénario: Le lien est accessible à tous les membres, pas seulement au propriétaire
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Partage"
    Alors pour "Bob", le menu burger propose "Générer un lien de partage"

  Scénario: Un utilisateur arrivant par le lien rejoint la squad et le board
    Étant donné que "Carol" n'est pas membre de la squad
    Quand "Carol" ouvre le lien de partage du board "Rétro Partage"
    Alors "Carol" rejoint automatiquement la squad du board
    Et "Carol" voit le board "Rétro Partage"
