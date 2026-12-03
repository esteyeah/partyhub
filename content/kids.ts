/**
 * Mode −14 ans : références connues des enfants, pas de contenu « adulte »
 * (séries violentes, films interdits aux moins de 12/16 ans…), et des questions en plus.
 */
import type { ClosestQuestion } from './closest';
import { LIST_QUESTIONS, type ListQuestion } from './lists';
import type { OrderTheme } from './order';
import type { QuizQuestion } from './quiz';

/* ---------------- Ce qui reste autorisé dans les jeux existants ---------------- */

/** Qui suis-je ? (noms) */
export const KIDS_WHO = new Set([
  'Kylian Mbappé', 'Zinédine Zidane', 'Teddy Riner', 'Squeezie', 'Thomas Pesquet', 'Usain Bolt', 'Michael Jordan', 'Lionel Messi',
  'Cristiano Ronaldo', 'Antoine Griezmann', 'Antoine Dupont', 'Léon Marchand', 'Tony Parker', 'Omar Sy', 'Inoxtag', 'Stromae',
  'Napoléon Bonaparte', 'Albert Einstein', 'Marie Curie', 'Charles de Gaulle', 'Youri Gagarine',
  'Scooby-Doo', 'Iron Man', 'Spider-Man', 'Woody', 'Homer Simpson', 'Harry Potter', 'Mario', 'Dark Vador', 'Astérix', 'Bob l’éponge',
  'Tintin', 'Le Petit Prince', 'Shrek', 'Batman', 'Link', 'Pikachu', 'Gandalf', 'Sherlock Holmes', 'Jack Sparrow', 'Lara Croft', 'Gaston Lagaffe',
  'La Joconde', 'La tour Eiffel', 'Minecraft', 'Tetris', 'Fortnite', 'Rocket League', 'Among Us', 'Wii Sports', 'Le Roi lion', 'Dragon Ball', 'One Piece',
  'Koh-Lanta', 'Le Cri', 'La Nuit étoilée', 'Le Penseur', 'Titanic', 'Despacito', 'Gangnam Style', 'Thriller', 'Bohemian Rhapsody',
]);

/** Devine l'image (noms) */
export const KIDS_PIXEL = new Set([
  'Zinédine Zidane', 'Kylian Mbappé', 'Lionel Messi', 'Cristiano Ronaldo', 'Antoine Griezmann', 'Teddy Riner', 'Tony Parker', 'Victor Wembanyama',
  'LeBron James', 'Usain Bolt', 'Roger Federer', 'Rafael Nadal', 'Omar Sy', 'Squeezie', 'Angèle', 'Stromae', 'Céline Dion', 'Taylor Swift',
  'Ed Sheeran', 'Shakira', 'Emmanuel Macron', 'Barack Obama', 'Dwayne Johnson', 'Jackie Chan', 'Albert Einstein', 'Antoine Dupont',
  'Léon Marchand', 'Thomas Pesquet', 'Michael Jordan', 'Lewis Hamilton', 'Louis de Funès', 'Marie Curie', 'Gims', 'Soprano', 'Bruno Mars',
  'Minecraft', 'Fortnite', 'Zelda : Breath of the Wild', 'Super Mario Odyssey', 'Mario Kart 8', 'Super Smash Bros. Ultimate',
  'Animal Crossing : New Horizons', 'Rocket League', 'Among Us', 'Fall Guys', 'Sonic the Hedgehog', 'Les Sims 4', 'Crash Bandicoot',
  'Super Mario 64', 'Pokémon Écarlate et Violet', 'Pokémon Rouge et Bleu', 'Rayman', 'Donkey Kong Country', 'Wii Sports', 'Stardew Valley',
  'Celeste', 'Hogwarts Legacy', 'Marvel’s Spider-Man',
  'Le Roi lion', 'Toy Story', 'Le Monde de Nemo', 'Shrek', 'Star Wars', 'Harry Potter à l’école des sorciers', 'Pirates des Caraïbes',
  'Retour vers le futur', 'E.T.', 'La Reine des neiges', 'Là-haut', 'Ratatouille', 'Coco', 'Vice-versa', 'Les Indestructibles', 'Monstres et Cie',
  'WALL-E', 'Cars', 'Moi, moche et méchant', 'Astérix & Obélix : Mission Cléopâtre', 'Avengers : Endgame', 'Spider-Man : No Way Home',
  'Barbie', 'Le Voyage de Chihiro', 'Mon voisin Totoro', 'Jurassic Park', 'Avatar', 'La Grande Vadrouille', 'Un p’tit truc en plus',
  'Stranger Things', 'Les Simpson', 'Malcolm', 'Mercredi', 'One Piece', 'Kaamelott', 'Le Prince de Bel-Air', 'Ma famille d’abord',
]);

/** Devine la date (textes) */
export const KIDS_DATES = new Set([
  'Christophe Colomb atteint l’Amérique', 'Prise de la Bastille', 'Sacre de Napoléon Ier', 'Naufrage du Titanic', 'Premier homme sur la Lune',
  'Chute du mur de Berlin', 'Mise en circulation des pièces et billets en euros', 'Premier confinement en France (Covid-19)', 'Inauguration de la tour Eiffel',
  'Premiers Jeux olympiques modernes, à Athènes', 'Premier Tour de France cycliste', 'Première apparition de Tintin', 'Première Coupe du monde de football, en Uruguay',
  'Première apparition d’Astérix', 'Sortie du premier film Star Wars', 'Sortie de Super Mario Bros. sur NES', 'Sortie de la Game Boy',
  'Premier épisode des Simpson en série', 'Sortie de la PlayStation au Japon', 'Sortie des premiers jeux Pokémon au Japon',
  'Publication du premier livre Harry Potter', 'Création de Google', 'La France devient championne du monde de football pour la première fois',
  'Mise en ligne de YouTube', 'Présentation du premier iPhone', 'Incendie de Notre-Dame de Paris', 'Premier vol motorisé des frères Wright',
  'Débarquement allié en Normandie', 'Couronnement de Charlemagne comme empereur', 'Mort de Louis XIV', 'Bataille de Waterloo',
]);

/** Devine le film (réponses) */
export const KIDS_MOVIES = new Set([
  'Toy Story', 'Le Monde de Nemo', 'Le Monde de Dory', 'Les Indestructibles', 'Cars', 'Moi, moche et méchant', 'Vice-versa', 'Les Mondes de Ralph',
  'L’Âge de glace', 'Chicken Run', 'Tempête de boulettes géantes', 'Soul', 'Sauvez Willy', 'Chérie, j’ai rétréci les gosses', 'Maman, j’ai raté l’avion',
  'Jurassic Park', 'SOS Fantômes', 'La Mélodie du bonheur', 'Un jour sans fin', 'Malcolm', 'Ma famille d’abord', 'La Fête à la maison', 'La Vie de famille',
  'Notre belle famille', 'Papa bricole', 'Les Années coup de cœur', 'Incorrigible Cory',
]);

/** Classe 7 : thèmes trop « adultes » à retirer */
export const KIDS_ORDER_EXCLUDE = new Set(['entrees-france', 'douze-coups', 'om-matchs']);

/** Cite-en un max : questions retirées */
export const KIDS_LIST_EXCLUDE = new Set([
  'Cite un rappeur français', 'Cite une série Netflix', 'Cite une série TV américaine', 'Cite une série TV française',
  'Cite un chanteur ou une chanteuse francophone de plus de 50 ans', 'Cite un film français qui a fait plus de 10 millions d’entrées au cinéma en France',
  'Cite un département français (son nom)', 'Cite un vainqueur du Ballon d’Or',
]);

/** Au plus proche : questions existantes gardées */
export const KIDS_CLOSEST = new Set([
  'Combien de pattes a une araignée ?', 'Combien de planètes compte le système solaire ?', 'Combien d’étoiles y a-t-il sur le drapeau européen ?',
  'Combien de touches compte un piano standard ?', 'Combien de cases compte un plateau de Monopoly ?', 'Combien de Pokémon compte la première génération ?',
  'Combien de lettres compte l’alphabet français ?', 'Combien de minutes y a-t-il dans une journée ?', 'Combien d’États composent les États-Unis ?',
  'Quelle est la hauteur de la tour Eiffel ?', 'Quelle est la hauteur de l’Everest ?', 'Quelle est la hauteur du mont Blanc ?', 'Combien d’os compte le squelette d’un adulte ?',
  'Combien de dents compte un adulte (dents de sagesse comprises) ?', 'En quelle année est né Kylian Mbappé ?', 'En quelle année est né Squeezie ?',
  'Combien de Ballons d’Or Lionel Messi a-t-il remportés ?', 'Combien de joueurs compose une équipe de handball sur le terrain ?', 'Combien de départements compte la France ?',
  'Combien de régions compte la France ?', 'Combien d’habitants compte la France (environ) ?',
]);

/** Quiz : questions existantes gardées */
export const KIDS_QUIZ_KEEP = new Set([
  'Au Monopoly (version française), quelle est la rue la plus chère ?',
  'Combien de Coupes du monde l’équipe de France a-t-elle gagnées ?',
  'Combien de cases compte un échiquier ?',
  'Combien de cœurs possède une pieuvre ?',
  'Combien de fois la lettre « a » apparaît-elle dans « abracadabra » ?',
  'Combien de fois peut-on soustraire 10 de 100 ?',
  'Combien de joueurs compte une équipe de volley-ball sur le terrain ?',
  'Combien de jours compte une année bissextile ?',
  'Combien de mois de l’année comptent 28 jours ?',
  'Combien de pattes possède une araignée ?',
  'Combien de touches compte un piano standard ?',
  'Combien dure une mi-temps au football (hors temps additionnel) ?',
  'Combien d’animaux de chaque espèce Moïse a-t-il emmenés dans l’arche ?',
  'Combien d’os compte le squelette d’un adulte ?',
  'Combien vaut la somme des angles d’un triangle ?',
  'Comment s’appelle la lampe qui saute dans le logo de Pixar ?',
  'Comment s’appelle le chien de Garfield ?',
  'Comment s’appelle le frère de Mario ?',
  'Comment s’appelle le héros de la série de jeux « The Legend of Zelda » ?',
  'Comment s’appelle le robot dont WALL-E tombe amoureux ?',
  'C’est l’enfant de tes parents, mais ce n’est ni ton frère ni ta sœur. Qui est-ce ?',
  'Dans quel jeu vidéo croise-t-on des Creepers ?',
  'Dans quel pays sont nés les Jeux olympiques antiques ?',
  'Dans « Phinéas et Ferb », comment s’appelle le savant fou ennemi de Perry ?',
  'Dans « Phinéas et Ferb », comment s’appelle l’ornithorynque agent secret ?',
  'De quelle couleur est la « boîte noire » d’un avion ?',
  'En quelle année a eu lieu la prise de la Bastille ?',
  'En quelle année l’Homme a-t-il marché sur la Lune pour la première fois ?',
  'Je commence la nuit et je termine le matin. Qui suis-je ?',
  'Je suis plein de trous mais je retiens l’eau. Qui suis-je ?',
  'Je suis toujours devant toi mais tu ne peux jamais me voir. Qui suis-je ?',
  'Le père de Toto a trois fils : Riri, Fifi et… ?',
  'Plus il y en a, moins on voit. Qu’est-ce que c’est ?',
  'Quel astre est le plus proche de la Terre ?',
  'Quel est le plus grand mammifère du monde ?',
  'Quel est le plus grand océan du monde ?',
  'Quel est le plus long fleuve de France ?',
  'Quel est le tout premier long-métrage des studios Pixar (1995) ?',
  'Quel jour de la semaine Garfield déteste-t-il ?',
  'Quel nombre complète la suite : 1, 1, 2, 3, 5, 8, … ?',
  'Quel nombre complète la suite : 1, 4, 9, 16, 25, … ?',
  'Quel pays a remporté la Coupe du monde de football 2022 ?',
  'Quel plat Garfield adore-t-il par-dessus tout ?',
  'Quelle lettre complète la suite : J, F, M, A, M, J, J, … ?',
  'Quelle lettre complète la suite : L, M, M, J, V, S, … ?',
  'Quelle planète est surnommée « la planète rouge » ?',
  'Qui a peint « La Joconde » ?',
  'Qui a écrit « Le Petit Prince » ?',
  'Qui a été le premier humain à marcher sur la Lune ?',
  'Qui présente l’émission « Koh-Lanta » ?',
  'Qu’est-ce qui a des dents mais ne mord jamais ?',
  'Qu’est-ce qui monte et descend sans jamais bouger ?',
  'Qu’est-ce qui peut remplir une pièce sans prendre de place ?',
  'Qu’est-ce qui se mouille en séchant ?',
  'Qu’est-ce qui t’appartient mais que les autres utilisent plus que toi ?',
  'Si tu doubles le 2ᵉ d’une course, à quelle place es-tu ?',
  'Si tu prononces mon nom, je disparais. Qui suis-je ?',
  'Un fermier a 17 moutons. Tous sauf 9 meurent. Combien en reste-t-il ?',
]);

/* ---------------- Nouvelles questions −14 ans ---------------- */

const q = (question: string, choices: QuizQuestion['choices'], answer: QuizQuestion['answer'], explanation?: string): QuizQuestion => ({ category: 'culture', question, choices, answer, explanation });

export const KIDS_QUIZ: QuizQuestion[] = [
  q('Quel est le plus grand animal du monde ?', ['L’éléphant', 'La baleine bleue', 'La girafe', 'Le requin-baleine'], 1),
  q('Combien de pattes a un insecte ?', ['4', '6', '8', '10'], 1),
  q('Quel animal est le roi de la savane ?', ['Le tigre', 'L’éléphant', 'Le lion', 'Le guépard'], 2),
  q('Quel est l’animal terrestre le plus rapide ?', ['Le lion', 'Le guépard', 'Le cheval', 'L’autruche'], 1),
  q('De quelle couleur est le sang d’une pieuvre ?', ['Rouge', 'Vert', 'Bleu', 'Noir'], 2),
  q('Quelle planète est surnommée la planète rouge ?', ['Vénus', 'Jupiter', 'Mars', 'Saturne'], 2),
  q('Quelle est la plus grosse planète du système solaire ?', ['La Terre', 'Saturne', 'Jupiter', 'Neptune'], 2),
  q('Combien de couleurs y a-t-il dans un arc-en-ciel ?', ['5', '6', '7', '8'], 2),
  q('Quelle est la capitale de l’Italie ?', ['Milan', 'Rome', 'Venise', 'Naples'], 1),
  q('Quelle est la capitale de l’Espagne ?', ['Barcelone', 'Séville', 'Madrid', 'Valence'], 2),
  q('Sur quel continent se trouve l’Égypte ?', ['Asie', 'Afrique', 'Europe', 'Amérique'], 1),
  q('Quel est le plus long fleuve de France ?', ['La Seine', 'Le Rhône', 'La Loire', 'La Garonne'], 2),
  q('Comment s’appelle le meilleur ami de Mario ? (son frère)', ['Wario', 'Luigi', 'Yoshi', 'Toad'], 1),
  q('Quel Pokémon est jaune et lance des éclairs ?', ['Salamèche', 'Carapuce', 'Pikachu', 'Évoli'], 2),
  q('Dans « La Reine des neiges », comment s’appelle le bonhomme de neige ?', ['Sven', 'Olaf', 'Kristoff', 'Hans'], 1),
  q('Dans « Le Roi lion », comment s’appelle le père de Simba ?', ['Scar', 'Mufasa', 'Rafiki', 'Timon'], 1),
  q('Dans « Toy Story », comment s’appelle le cow-boy ?', ['Buzz', 'Woody', 'Jessie', 'Rex'], 1),
  q('Dans quelle ville habite Bob l’éponge ?', ['Bikini Bottom', 'Springfield', 'Atlantis', 'Coral City'], 0),
  q('Comment s’appelle l’école de sorcellerie de Harry Potter ?', ['Beauxbâtons', 'Poudlard', 'Durmstrang', 'Gringotts'], 1),
  q('Quel super-héros est aussi Peter Parker ?', ['Batman', 'Iron Man', 'Spider-Man', 'Superman'], 2),
  q('Dans Minecraft, quel monstre vert explose ?', ['Le zombie', 'Le squelette', 'Le creeper', 'L’enderman'], 2),
  q('Dans « Astérix », qui est tombé dans la potion magique quand il était petit ?', ['Astérix', 'Obélix', 'Panoramix', 'Idéfix'], 1),
  q('Combien de joueurs y a-t-il dans une équipe de football sur le terrain ?', ['9', '10', '11', '12'], 2),
  q('Dans quel sport utilise-t-on un ballon ovale ?', ['Le basket', 'Le rugby', 'Le volley', 'Le handball'], 1),
  q('Dans quel pays ont eu lieu les Jeux olympiques de 2024 ?', ['Japon', 'États-Unis', 'France', 'Italie'], 2),
  q('Combien de jours y a-t-il dans une année bissextile ?', ['364', '365', '366', '367'], 2),
  q('Combien de côtés a un hexagone ?', ['5', '6', '7', '8'], 1),
  q('Combien font 7 × 8 ?', ['54', '56', '58', '64'], 1),
  q('Quel est l’océan le plus grand ?', ['Atlantique', 'Indien', 'Pacifique', 'Arctique'], 2),
  q('Quel instrument a des touches noires et blanches ?', ['La guitare', 'Le piano', 'La flûte', 'Le violon'], 1),
  q('Quel animal fabrique le miel ?', ['La guêpe', 'L’abeille', 'Le papillon', 'La fourmi'], 1),
  q('Comment appelle-t-on le bébé du cheval ?', ['Le veau', 'Le poulain', 'L’agneau', 'Le chevreau'], 1),
  q('Que mange principalement le panda ?', ['Du poisson', 'Du bambou', 'Des fruits', 'De l’herbe'], 1),
  q('Quel animal peut changer de couleur pour se cacher ?', ['Le caméléon', 'Le lézard', 'La grenouille', 'Le serpent'], 0),
  q('Quelle est la couleur du cheval blanc d’Henri IV ?', ['Noir', 'Marron', 'Blanc', 'Gris'], 2, 'Une question piège… la réponse est dans la question !'),
  q('Qui a peint « La Joconde » ?', ['Picasso', 'Léonard de Vinci', 'Van Gogh', 'Monet'], 1),
  q('Combien de temps met la Terre pour faire le tour du Soleil ?', ['Un jour', 'Un mois', 'Un an', 'Dix ans'], 2),
  q('Quel est le plus haut sommet de France ?', ['Le mont Blanc', 'Le mont Ventoux', 'Le puy de Dôme', 'Le Canigou'], 0),
  q('Quelle console a été créée par Nintendo ?', ['PlayStation', 'Xbox', 'Switch', 'Mega Drive'], 2),
  q('Dans Fortnite, comment s’appelle l’endroit où l’on saute au début ?', ['L’avion', 'Le bus de combat', 'L’hélicoptère', 'La fusée'], 1),
  q('Quel personnage de jeu vidéo est un hérisson bleu ?', ['Mario', 'Sonic', 'Kirby', 'Crash'], 1),
  q('Quelle est la langue la plus parlée au Brésil ?', ['L’espagnol', 'Le portugais', 'L’anglais', 'Le brésilien'], 1),
];

const n = (question: string, answer: number, unit?: string, decimals = false): ClosestQuestion => ({ q: question, answer, unit, decimals });
export const KIDS_CLOSEST_EXTRA: ClosestQuestion[] = [
  n('Combien de pattes a un mille-pattes « Illacme plenipes » (le record) ?', 750, 'pattes'),
  n('Combien de temps (en années) peut vivre une tortue géante des Galápagos ?', 150, 'ans'),
  n('Combien de dents a un humain enfant (dents de lait) ?', 20, 'dents'),
  n('Combien de cœurs a une pieuvre ?', 3),
  n('Combien d’heures dort un koala par jour (environ) ?', 20, 'heures'),
  n('Combien pèse un éléphant d’Afrique adulte (environ, en tonnes) ?', 6, 'tonnes'),
  n('Combien de joueurs y a-t-il dans une équipe de rugby à XV sur le terrain ?', 15),
  n('Combien de cases y a-t-il sur un échiquier ?', 64, 'cases'),
  n('Combien de Pokémon différents existe-t-il (toutes générations, environ) ?', 1025),
  n('Combien de kilomètres fait le tour de la Terre (environ) ?', 40000, 'km'),
  n('Combien de secondes y a-t-il dans une heure ?', 3600, 's'),
  n('Combien de pays participent à la Coupe du monde de foot 2026 ?', 48, 'équipes'),
];

const it = (label: string, value: number, show?: string) => ({ label, value, show });
export const KIDS_ORDER: OrderTheme[] = [
  {
    id: 'kids-pokedex',
    q: 'Classe ces Pokémon selon leur numéro dans le Pokédex (du plus petit au plus grand)',
    top: 'Numéro le plus petit',
    bottom: 'Numéro le plus grand',
    dir: 'asc',
    items: [it('Bulbizarre', 1, 'n° 1'), it('Salamèche', 4, 'n° 4'), it('Carapuce', 7, 'n° 7'), it('Pikachu', 25, 'n° 25'), it('Rondoudou', 39, 'n° 39'), it('Miaouss', 52, 'n° 52'), it('Psykokwak', 54, 'n° 54'), it('Magicarpe', 129, 'n° 129'), it('Évoli', 133, 'n° 133'), it('Ronflex', 143, 'n° 143'), it('Mewtwo', 150, 'n° 150'), it('Mew', 151, 'n° 151')],
  },
  {
    id: 'kids-disney',
    q: 'Classe ces films d’animation du plus ancien au plus récent',
    top: 'Plus ancien',
    bottom: 'Plus récent',
    dir: 'asc',
    items: [it('Blanche-Neige', 1937, '1937'), it('Cendrillon', 1950, '1950'), it('Le Livre de la jungle', 1967, '1967'), it('La Petite Sirène', 1989, '1989'), it('Le Roi lion', 1994, '1994'), it('Toy Story', 1995, '1995'), it('Le Monde de Nemo', 2003, '2003'), it('Cars', 2006, '2006'), it('Raiponce', 2010, '2010'), it('La Reine des neiges', 2013, '2013'), it('Vaiana', 2016, '2016'), it('Encanto', 2021, '2021')],
  },
  {
    id: 'kids-poids',
    q: 'Classe ces animaux du plus lourd au plus léger',
    top: 'Plus lourd',
    bottom: 'Plus léger',
    dir: 'desc',
    items: [it('Baleine bleue', 150000, '≈ 150 tonnes'), it('Éléphant d’Afrique', 6000, '≈ 6 tonnes'), it('Hippopotame', 1500, '≈ 1,5 tonne'), it('Girafe', 1000, '≈ 1 tonne'), it('Vache', 700, '≈ 700 kg'), it('Ours polaire', 450, '≈ 450 kg'), it('Lion', 190, '≈ 190 kg'), it('Chien (labrador)', 30, '≈ 30 kg'), it('Chat', 4, '≈ 4 kg'), it('Lapin', 2, '≈ 2 kg'), it('Souris', 0.02, '≈ 20 g')],
  },
  {
    id: 'kids-vitesse',
    q: 'Classe ces animaux du plus rapide au plus lent',
    top: 'Plus rapide',
    bottom: 'Plus lent',
    dir: 'desc',
    items: [it('Guépard', 110, '≈ 110 km/h'), it('Lion', 80, '≈ 80 km/h'), it('Cheval', 70, '≈ 70 km/h'), it('Autruche', 65, '≈ 65 km/h'), it('Chat', 48, '≈ 48 km/h'), it('Humain (Usain Bolt)', 44, '≈ 44 km/h'), it('Éléphant', 25, '≈ 25 km/h'), it('Poule', 14, '≈ 14 km/h'), it('Tortue', 0.3, '≈ 0,3 km/h'), it('Escargot', 0.05, '≈ 0,05 km/h')],
  },
];

const L = (question: string, answers: string): ListQuestion => ({ q: question, answers: answers.split(',').map((a) => a.trim()).filter(Boolean) });
export const KIDS_LIST: ListQuestion[] = [
  L('Cite un animal de la ferme', 'Vache, Cochon|porc, Mouton, Chèvre, Poule, Coq, Poussin, Canard, Oie, Dinde, Lapin, Cheval, Âne, Poney, Chat, Chien, Taureau, Veau, Agneau, Brebis, Bouc, Cane, Pintade, Lama, Alpaga, Mule, Dindon, Jument'),
  L('Cite une couleur', 'Rouge, Bleu, Jaune, Vert, Orange, Violet, Rose, Noir, Blanc, Gris, Marron, Beige, Turquoise, Doré|or, Argenté|argent, Bordeaux, Indigo, Cyan, Magenta, Kaki, Mauve, Fuchsia, Corail, Saumon, Lilas, Ocre, Écarlate, Bronze, Crème, Ivoire, Lavande, Émeraude, Marine'),
  L('Cite un personnage de Disney ou Pixar', 'Mickey, Minnie, Donald, Daisy, Dingo, Pluto, Simba, Nala, Mufasa, Scar, Timon, Pumbaa, Elsa, Anna, Olaf, Kristoff, Sven, Woody, Buzz l\'Éclair|buzz, Jessie, Nemo, Dory, Marin, Flash McQueen|mcqueen, Martin, Ariel, Sebastian, Ursula, Belle, la Bête, Aladdin, Jasmine, Génie, Jafar, Raiponce, Cendrillon, Blanche-Neige, Aurore, Mulan, Pocahontas, Vaiana|moana, Maui, Stitch, Lilo, Bambi, Panpan, Dumbo, Peter Pan, Clochette, Capitaine Crochet, Baloo, Mowgli, Winnie l\'ourson|winnie, Tigrou, Bourriquet, Porcinet, Sully, Bob Razowski|bob, Wall-E, Eve, Rémy, Joie, Tristesse, Colère, Peur, Dégoût, Miguel, Hercule, Tarzan, Kuzco, Ralph, Vanellope, Mirabel, Asha, Hiro, Baymax, Merida, Tiana, Judy Hopps|judy, Nick Wilde|nick'),
  L('Cite un légume', 'Carotte, Pomme de terre|patate, Tomate, Courgette, Aubergine, Poivron, Concombre, Salade|laitue, Épinard, Brocoli, Chou-fleur, Chou, Haricot vert, Petit pois, Poireau, Oignon, Ail, Échalote, Navet, Radis, Betterave, Céleri, Fenouil, Artichaut, Asperge, Potiron, Citrouille, Courge, Butternut, Maïs, Champignon, Endive, Patate douce, Panais, Topinambour, Chou de Bruxelles, Blette, Cresson, Mâche, Roquette, Lentille, Pois chiche, Fève'),
  L('Cite un animal de la savane', 'Lion, Lionne, Éléphant, Girafe, Zèbre, Rhinocéros, Hippopotame, Guépard, Léopard, Hyène, Gnou, Gazelle, Antilope, Buffle, Phacochère, Suricate, Autruche, Crocodile, Babouin, Lycaon, Vautour, Chacal, Impala, Okapi, Serval, Mangouste, Marabout, Calao, Pangolin'),
  L('Cite un personnage de Mario', 'Mario, Luigi, Peach|princesse peach, Bowser, Yoshi, Toad, Daisy, Wario, Waluigi, Donkey Kong, Diddy Kong, Harmonie|rosalina, Bowser Jr, Koopa Troopa|koopa, Goomba, Boo, Maskass|shy guy, Lakitu, Kamek, Birdo, Toadette, Pauline, Skelerex, Bob-omb, Plante Piranha, Roi Boo, Wiggler, Chomp, Cappy, Nabbit'),
  L('Cite un instrument de musique', 'Piano, Guitare, Violon, Batterie, Flûte, Trompette, Saxophone, Clarinette, Violoncelle, Contrebasse, Harpe, Accordéon, Harmonica, Tambour, Triangle, Xylophone, Basse, Synthétiseur, Orgue, Trombone, Tuba, Cor, Hautbois, Basson, Ukulélé, Banjo, Mandoline, Djembé, Cymbales, Maracas, Castagnettes, Cornemuse, Flûte à bec, Alto, Clavecin, Tambourin, Bongo'),
];

/** Questions « Cite-en un max » selon le mode */
export const kidsLists = (kids: boolean): ListQuestion[] => (kids ? [...LIST_QUESTIONS.filter((x) => !KIDS_LIST_EXCLUDE.has(x.q)), ...KIDS_LIST] : LIST_QUESTIONS);
