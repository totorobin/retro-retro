# language: fr
Fonctionnalité: Création et modification des formes (rectangle, cercle, ovale, polygone)
  En tant que participant en mode Création,
  Je veux dessiner et modifier des rectangles sur le board,
  Afin de structurer l'espace de la rétrospective.

  Contexte:
    Étant donné que je suis connecté à l'application
    Et que j'accède à un board que j'ai créé

  Scénario: Dessiner un rectangle par glisser-déposer
    Quand j'utilise l'outil de création de rectangle
    Et que je dessine un rectangle sur le board de 200 pixels de côté
    Alors un rectangle est créé sur le board
    Et le rectangle est enregistré en base de données

  Scénario: Un tracé trop petit ne crée aucun rectangle
    Quand j'utilise l'outil de création de rectangle
    Et que je dessine un rectangle de 5 pixels de côté
    Alors aucun rectangle n'est créé sur le board

  Scénario: Modifier la couleur de fond et la transparence d'un rectangle
    Étant donné qu'un rectangle existe sur le board
    Quand je sélectionne le rectangle
    Et que je modifie la couleur de fond en "#ff0000" et l'opacité à 40
    Alors les propriétés du rectangle sont enregistrées en base de données

  Scénario: Déplacer un rectangle
    Étant donné qu'un rectangle existe sur le board
    Quand je sélectionne le rectangle
    Et que je déplace le rectangle de 100 pixels vers la droite
    Alors la position du rectangle est enregistrée en base de données

  Scénario: Redimensionner un rectangle par ses poignées
    Étant donné qu'un rectangle existe sur le board
    Quand je sélectionne le rectangle
    Et que je redimensionne le rectangle de 50 pixels par son coin bas-droit
    Alors la taille du rectangle est enregistrée en base de données

  Scénario: Un rectangle créé apparaît en temps réel pour les autres participants
    Étant donné que "Bob" est membre de la squad et ouvre le board "Rétro Test"
    Quand j'utilise l'outil de création de rectangle
    Et que je dessine un rectangle sur le board de 200 pixels de côté
    Alors pour "Bob", le board compte 1 élément

  Scénario: Le rectangle est rechargé à la réouverture du board
    Étant donné qu'un rectangle existe sur le board
    Quand je recharge la page
    Alors le board compte 1 élément

  Scénario: En mode Présentation, un rectangle ne peut pas être déplacé
    Étant donné qu'un rectangle existe sur le board
    Et que je passe le board en mode "Présentation" via le switch en haut au centre
    Quand je tente de déplacer le rectangle
    Alors la position du rectangle en base de données est inchangée

  Scénario: Dessiner un cercle ou un ovale par glisser-déposer
    Quand j'utilise l'outil de création de cercle
    Et que je dessine un cercle ovale sur le board
    Alors un cercle est créé sur le board
    Et le cercle est enregistré en base de données

  Scénario: Maintenir Maj contraint le tracé à un cercle parfait
    Quand j'utilise l'outil de création de cercle
    Et que je dessine un cercle ovale en maintenant la touche Maj
    Alors le cercle enregistré a le même rayon horizontal et vertical

  Scénario: Créer un polygone en ajoutant des sommets et en le fermant par double-clic
    Quand j'utilise l'outil de création de polygone
    Et que je clique sur 4 sommets du board
    Et que je double-clique sur le dernier sommet
    Alors un polygone à 4 sommets est créé sur le board
    Et le polygone est enregistré en base de données

  Scénario: Cliquer sur le premier sommet ferme le polygone
    Quand j'utilise l'outil de création de polygone
    Et que je clique sur 3 sommets du board
    Et que je clique sur le premier sommet
    Alors un polygone à 3 sommets est créé sur le board

  Scénario: La touche Échap annule le tracé en cours
    Quand j'utilise l'outil de création de polygone
    Et que je clique sur 2 sommets du board
    Et que j'appuie sur la touche Échap
    Alors aucun polygone n'est créé sur le board

  Scénario: Le polygone est rechargé à la réouverture du board
    Quand j'utilise l'outil de création de polygone
    Et que je clique sur 3 sommets du board
    Et que je clique sur le premier sommet
    Et que je recharge la page
    Alors le board compte 1 élément
