/**
 * « Anecdrôles » : une petite histoire drôle (😂) ou simplement intéressante (💡),
 * affichée quand on révèle la réponse. Clé = texte de la question (quiz, au plus proche,
 * Cite-en un max), de l'événement (Devine la date), le nom (Qui suis-je, Devine l'image),
 * le titre du film (Devine le film) ou l'identifiant du thème (Classe 7).
 */
export interface Anecdote {
  text: string;
  funny: boolean;
}

const A: Record<string, Anecdote> = {};
const d = (keys: string | string[], text: string) => [keys].flat().forEach((k) => (A[k] = { text, funny: true }));
const i = (keys: string | string[], text: string) => [keys].flat().forEach((k) => (A[k] = { text, funny: false }));

/* ---------------- Au plus proche ---------------- */
i('Combien de touches compte un piano standard ?', '52 touches blanches et 36 noires.');
d('Combien de cases compte un plateau de Monopoly ?', 'L’ancêtre du Monopoly, « The Landlord’s Game » (1904), avait été inventé par Elizabeth Magie pour dénoncer… les méfaits des propriétaires. Raté.');
i('Combien d’étoiles y a-t-il sur le drapeau européen ?', 'Il y en a toujours 12, quel que soit le nombre de pays : le chiffre symbolise la perfection et l’unité.');
i('Combien d’os compte le squelette d’un adulte ?', 'Un bébé en a environ 300 : beaucoup fusionnent en grandissant.');
d('Combien de planètes compte le système solaire ?', 'Pluton s’est fait virer du club en 2006, rétrogradée en « planète naine ».');
i('Quelle est la hauteur de la tour Eiffel ?', 'Elle grandit d’une quinzaine de centimètres l’été : le fer se dilate à la chaleur.');
i('Combien de secondes met la lumière du Soleil pour atteindre la Terre (environ) ?', 'Environ 8 minutes 20 : on voit donc toujours le Soleil tel qu’il était il y a 8 minutes.');
d('Combien de chromosomes possède un être humain ?', 'La pomme de terre en a 48… deux de plus que nous.');
i('Combien de kilomètres mesure un marathon ?', 'Les 42,195 km datent des JO de Londres 1908 : le départ au château de Windsor et l’arrivée devant la loge royale imposaient cette distance.');
d('Quel est le record du monde du 100 m (Usain Bolt) ?', 'Pendant les JO de Pékin 2008, Bolt raconte avoir mangé des nuggets de poulet à presque tous les repas… et il a battu le record du monde.');
i('Combien de secondes dure « Bohemian Rhapsody » de Queen ?', 'La maison de disques trouvait le morceau beaucoup trop long pour passer à la radio. C’est devenu l’un des plus grands tubes de l’histoire.');
d('Combien de secondes dure le clip de « Gangnam Style » ?', 'En 2014, le clip a dépassé la limite du compteur de vues de YouTube (2 147 483 647) : YouTube a dû le modifier.');
i('Combien d’années a duré le règne de Louis XIV ?', '72 ans, le règne le plus long de l’histoire de France : il est devenu roi à 4 ans.');
i('Combien de Pokémon compte la première génération ?', 'Mew, le 151e, a été ajouté en douce par un programmeur juste avant la sortie du jeu.');
d('Combien de saisons compte Game of Thrones ?', 'Dans la saison 8, un gobelet de café a été oublié sur une table de banquet… en plein Moyen Âge fantastique.');
i('Quelle est la température à la surface du Soleil (environ) ?', 'Bizarrement, l’atmosphère du Soleil (la couronne) est bien plus chaude que sa surface : plus d’un million de degrés.');

/* ---------------- Devine la date ---------------- */
i('Couronnement de Charlemagne comme empereur', 'Charlemagne aurait essayé toute sa vie d’apprendre à écrire, sans vraiment y parvenir.');
d('Prise de la Bastille', 'Il n’y avait que 7 prisonniers dans la Bastille ce jour-là.');
d('Naufrage du Titanic', 'Le chef boulanger, Charles Joughin, aurait survécu des heures dans l’eau glacée… après avoir bu pas mal de whisky.');
d('Inauguration de la tour Eiffel', 'Maupassant détestait la tour et déjeunait à son restaurant : « le seul endroit de Paris d’où on ne la voit pas ».');
d('Vol de la Joconde au Louvre', 'Picasso a été interrogé par la police. Le vrai voleur, Vincenzo Peruggia, a caché le tableau chez lui pendant plus de 2 ans.');
i('Premier homme sur la Lune', 'Un interrupteur du module lunaire s’est cassé : Buzz Aldrin l’a remplacé… avec un feutre.');
d('Premier Tour de France cycliste', 'L’année suivante, en 1904, les quatre premiers ont été disqualifiés : certains avaient pris le train !');
d('Sortie de la Game Boy', 'Une Game Boy a survécu à un bombardement pendant la guerre du Golfe : à moitié fondue, elle fonctionne encore.');
i('Envoi du premier SMS', 'Il disait simplement « Merry Christmas » et a été envoyé depuis un ordinateur.');
i('Création de Google', 'Le nom vient de « googol », le nombre 1 suivi de 100 zéros… mal orthographié.');
i('Mise en ligne de YouTube', 'La première vidéo, « Me at the zoo », dure 19 secondes : un des fondateurs devant des éléphants.');
d('Présentation du premier iPhone', 'Le premier iPhone ne savait même pas faire de copier-coller : il a fallu attendre 2009.');
i('Festival de Woodstock', 'Il ne s’est pas tenu à Woodstock, mais à Bethel, à environ 70 km de là.');
d('Sortie du premier film Star Wars', 'Le cri de Chewbacca mélange des bruits d’ours, de morse, de lion et de blaireau.');
i('Première Coupe du monde de football, en Uruguay', 'Le tout premier but de l’histoire de la Coupe du monde a été marqué par un Français, Lucien Laurent.');
i('Création de Facebook', 'Au départ, le site était réservé aux étudiants de Harvard.');
i('Premier vol motorisé des frères Wright', 'Le premier vol a duré 12 secondes, sur 36 mètres.');
d('Chute du mur de Berlin', 'Le mur est tombé presque par erreur : un porte-parole a annoncé à la télé l’ouverture des frontières « immédiatement »… alors que ce n’était pas prévu.');
i('Abolition de la peine de mort en France', 'La dernière exécution en France date de 1977… à la guillotine.');
i('Mort de Victor Hugo', 'Plus d’un million de personnes ont suivi ses funérailles à Paris.');
d('Brevet du téléphone déposé par Graham Bell', 'Graham Bell voulait qu’on réponde au téléphone en disant « Ahoy ! ».');
i('Première apparition de Tintin', 'C’était dans « Tintin au pays des Soviets », en 1929.');
i('Sortie de Super Mario Bros. sur NES', 'Avant d’être Mario, le personnage s’appelait « Jumpman » dans Donkey Kong.');

/* ---------------- Qui suis-je ? / Devine l'image ---------------- */
d('Napoléon Bonaparte', 'Napoléon n’était pas petit : environ 1,69 m, dans la moyenne de l’époque. La légende vient en partie des caricatures anglaises.');
d('Albert Einstein', 'Einstein « nul en maths » est un mythe : il maîtrisait le calcul intégral avant 15 ans.');
i('Mario', 'Avant d’être Mario, il s’appelait « Jumpman » et était charpentier, pas plombier.');
i('Pikachu', 'Son nom vient de « pika » (le crépitement électrique) et « chu » (le couinement de la souris en japonais).');
i('Homer Simpson', 'Son « D’oh ! » est entré dans le dictionnaire d’Oxford.');
d('Dark Vador', 'L’acteur sous le casque, David Prowse, avait un fort accent anglais : sa voix a été remplacée par celle de James Earl Jones.');
i('Bob l’éponge', 'Son créateur, Stephen Hillenburg, était biologiste marin.');
d('Sherlock Holmes', 'Dans les livres, Sherlock Holmes ne dit jamais « Élémentaire, mon cher Watson ».');
i('Tetris', 'Tetris a été inventé en 1984 par un ingénieur soviétique, Alekseï Pajitnov.');
d('Usain Bolt', 'Pendant les JO de Pékin 2008, il raconte avoir mangé des nuggets à presque tous les repas.');
d('Michael Jordan', 'Au lycée, il n’a pas été pris dans l’équipe première la première fois qu’il a essayé.');
d('Banksy', 'En 2018, son tableau « La Fille au ballon » s’est autodétruit (en partie) juste après avoir été vendu aux enchères.');
i('Freddie Mercury', 'Il est né à Zanzibar sous le nom de Farrokh Bulsara.');
d('Kenny McCormick', 'Dans les premières saisons de South Park, Kenny meurt dans presque chaque épisode. « Ils ont tué Kenny ! »');
i('Le Penseur', 'À l’origine, il représentait le poète Dante, assis au-dessus de « La Porte de l’Enfer ».');
d('Boléro', 'Ravel lui-même le décrivait comme une pièce « sans musique ». C’est pourtant l’une des œuvres françaises les plus jouées au monde.');
d('Guernica', 'On raconte qu’un officier allemand a demandé à Picasso devant une photo du tableau : « C’est vous qui avez fait ça ? » – « Non, c’est vous. »');
d('Wii Sports', 'Tellement de joueurs ont lancé leur Wiimote dans la télé que Nintendo a dû renforcer les dragonnes.');
i('Among Us', 'Le jeu est sorti en 2018 dans l’indifférence générale, avant d’exploser deux ans plus tard.');
i('Rocket League', 'Il est la suite d’un jeu au nom interminable : « Supersonic Acrobatic Rocket-Powered Battle-Cars » (2008).');
i('Koh-Lanta', 'Le nom vient de l’île thaïlandaise où a été tournée la première saison, en 2001.');
i('Intouchables', 'Le film est inspiré de l’histoire vraie de Philippe Pozzo di Borgo et de son aide à domicile, Abdel Sellou.');
i('James Bond', 'Ian Fleming a emprunté le nom à un ornithologue américain, auteur d’un livre sur les oiseaux.');
i('Rocky Balboa', 'Stallone a écrit le scénario en quelques jours et a refusé de le vendre si on ne lui laissait pas le rôle.');
d('La tour Eiffel', 'Maupassant détestait la tour et déjeunait à son restaurant : « le seul endroit de Paris d’où on ne la voit pas ».');
d('La Joconde', 'Volée en 1911, elle est restée cachée plus de 2 ans. Picasso a même été interrogé par la police.');
i('Coluche', 'Il a lancé les Restos du cœur en 1985.');
i('Minecraft', 'C’est le jeu vidéo le plus vendu de l’histoire.');
i('Shrek', '« Schreck » veut dire « peur » en allemand (et en yiddish).');
i('Astérix', 'Il est né en 1959 dans le premier numéro du journal Pilote.');
i('Youri Gagarine', 'Premier homme dans l’espace en 1961, il n’a fait qu’un seul vol spatial.');
d('Titanic', 'Le chef boulanger, Charles Joughin, aurait survécu des heures dans l’eau glacée… après avoir bu pas mal de whisky.');
d('Gangnam Style', 'En 2014, le clip a dépassé la limite du compteur de vues de YouTube : YouTube a dû le modifier.');

/* ---------------- Devine le film ---------------- */
d('Les Dents de la mer', 'Le requin mécanique tombait sans arrêt en panne : c’est pour ça qu’on le voit si peu… et que le film fait si peur.');
d('Jurassic Park', 'Les cris des vélociraptors sont en partie des bruits de tortues qui s’accouplent.');
i('Matrix', 'Le célèbre code vert qui défile est fait de recettes de sushis scannées.');
i('Toy Story', 'C’est le tout premier long-métrage entièrement en images de synthèse.');
i('Le Monde de Nemo', 'Après le film, les ventes de poissons-clowns ont explosé.');
i('Maman, j’ai raté l’avion', 'Le film de gangsters que regarde Kevin n’existe pas : il a été tourné exprès.');
i('Un jour sans fin', 'Selon le réalisateur, Phil aurait revécu la même journée pendant une dizaine d’années.');
i('Chicken Run', 'C’est le film en pâte à modeler qui a rapporté le plus d’argent de l’histoire.');

/* ---------------- Classe 7 ---------------- */
d('histoire-piege', 'Cléopâtre a vécu plus près de nous (premier pas sur la Lune) que de la construction de la pyramide de Khéops.');
d('planetes', 'Pluton n’est plus dans la liste depuis 2006 : elle a été rétrogradée en « planète naine ».');
d('marques', 'Nintendo a commencé en fabriquant des cartes à jouer, et Samsung en vendant du poisson séché et des nouilles.');
d('consoles', 'Une Game Boy a survécu à un bombardement pendant la guerre du Golfe : à moitié fondue, elle fonctionne encore.');
i('gta', 'GTA devait au départ s’appeler « Race’n’Chase ».');
i('montagnes', 'Mesuré depuis sa base au fond de l’océan, le Mauna Kea dépasse 10 000 m : plus haut que l’Everest !');
i('douze-coups', 'Avec 647 participations, Émilien détient le record mondial de victoires dans un jeu télévisé.');
i('om-matchs', 'Steve Mandanda est le joueur le plus capé de l’histoire de l’OM, loin devant tous les autres.');
d('entrees-france', 'Un dessin animé de 1938 (Blanche-Neige) fait toujours partie des plus gros succès du cinéma en France.');
i('pays-habitants', 'L’Inde a dépassé la Chine en 2023 et est devenue le pays le plus peuplé du monde.');

/* ---------------- Cite-en un max ---------------- */
d('Cite un jeu de société', 'L’ancêtre du Monopoly avait été inventé pour dénoncer… les propriétaires qui s’enrichissent.');
i('Cite un Pokémon de la première génération', 'Mew a été ajouté en douce par un programmeur juste avant la sortie du jeu.');
i('Cite un vainqueur du Ballon d’Or', 'Lev Yachine (1963) reste le seul gardien de but à avoir remporté le Ballon d’Or.');
i('Cite un pays qui a gagné la Coupe du monde de football (hommes)', 'Le tout premier but de l’histoire de la Coupe du monde a été marqué par un Français, Lucien Laurent, en 1930.');
d('Cite un fruit', 'La tomate et l’avocat sont des fruits… et pour les botanistes, la banane est une baie mais pas la fraise.');
i('Cite une capitale européenne', 'Le Vatican est le plus petit État du monde : environ 0,44 km².');
i('Cite un personnage des Simpson', 'Le « D’oh ! » d’Homer est entré dans le dictionnaire d’Oxford.');
d('Cite un super-héros (Marvel ou DC)', 'Dans sa toute première version (1933), Superman était… un méchant chauve.');
d('Cite un sport qui n’est PAS aux Jeux olympiques', 'Le tir à la corde a été un sport olympique de 1900 à 1920.');
d('Cite une marque de voiture', 'Lamborghini a commencé en fabriquant des tracteurs.');
d('Cite un jeu vidéo adapté en film ou en série', 'Le film Super Mario Bros de 1993 a été un tel flop que Nintendo a attendu 30 ans avant le film d’animation de 2023.');
d('Cite un animal qui vit dans la mer ou l’océan', 'La pieuvre a trois cœurs et le sang bleu.');

export const ANECDOTES = A;
