# language: fr
Fonctionnalité: Mode Présentation et Post-its
  En tant qu'utilisateur participant à une rétrospective,
  Je veux créer des post-its et interagir avec ceux des autres,
  Afin de partager mes idées et mes réactions.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board en mode "Présentation"

  Scénario: Création et modification d'un post-it personnel
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand je sélectionne l'outil post-it
    Et que je saisis le texte "On a bien progressé sur le sprint"
    Alors le post-it est créé sur le board
    Et le texte n'est lisible que par moi (son créateur) par défaut
    Et pour "Bob", le texte du post-it est masqué

  Scénario: Dévoiler ses post-its personnels
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Et que j'ai créé plusieurs post-its privés
    Quand j'actionne le switch "Tout dévoiler" en bas au centre
    Alors l'ensemble de mes post-its deviennent lisibles pour tous les participants

  Scénario: Verrouillage d'un post-it lors de l'interaction
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Et qu'un post-it de "Bob" existe sur le board
    Quand je commence à déplacer le post-it
    Alors j'en prends le contrôle exclusif (verrouillage temporaire)
    Et l'élément est visuellement marqué comme verrouillé pour "Bob"
    Et "Bob" ne peut pas modifier ce post-it pendant que je le déplace
    Quand je relâche le post-it
    Alors le verrou du post-it est libéré

  Scénario: Réactions sur les post-its
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Et qu'un post-it de "Bob" existe sur le board
    Quand je sélectionne le post-it de "Bob"
    Et que j'ajoute un smiley "Pouce levé" sous ce post-it
    Alors le smiley "Pouce levé" est affiché sous le post-it
    Quand "Bob" ajoute également un smiley "Pouce levé" sur ce même post-it
    Alors un compteur d'incrément "2" s'affiche à côté du smiley

  Scénario: Utilisation du trait laser
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand je sélectionne l'outil "Trait laser"
    Et que je trace une ligne sur le board
    Alors la ligne est visible temporairement par tous les participants
    Et la ligne s'efface automatiquement au bout de 10 secondes

  Scénario: Le trait laser n'est pas enregistré en base de données
    Quand je sélectionne l'outil "Trait laser"
    Et que je trace une ligne sur le board
    Et que je recharge la page
    Alors le board ne compte aucun trait laser
    Et aucun élément n'est enregistré en base de données pour ce trait

  Scénario: Utilisation des pastilles de réaction
    Quand je sélectionne l'outil "Pastilles"
    Et que je choisis ma photo de profil comme tampon
    Et que je clique sur le board
    Alors une pastille de ma photo de profil est affichée à l'endroit cliqué
