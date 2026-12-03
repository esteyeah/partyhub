/**
 * « Le mot mystère » : un thème, et les lettres du mot se dévoilent une à une. Le premier qui trouve marque le plus.
 * `kids` : adapté au mode −14 ans.
 */
export interface WordItem {
  w: string;
  hint: string;
  kids?: boolean;
}

const K = (hint: string, words: string): WordItem[] => words.split(',').map((w) => ({ w: w.trim(), hint, kids: true }));
const A = (hint: string, words: string): WordItem[] => words.split(',').map((w) => ({ w: w.trim(), hint }));

export const WORD_ITEMS: WordItem[] = [
  ...K('🐾 Animal', 'Éléphant, Girafe, Crocodile, Kangourou, Hippopotame, Pingouin, Dauphin, Papillon, Tortue, Écureuil, Hérisson, Perroquet, Chameau, Rhinocéros, Guépard, Coccinelle, Grenouille, Flamant, Panda, Koala'),
  ...K('🍎 Fruit ou légume', 'Ananas, Framboise, Pastèque, Banane, Citrouille, Brocoli, Courgette, Aubergine, Clémentine, Myrtille, Concombre, Champignon'),
  ...K('🍕 À manger', 'Spaghetti, Croissant, Hamburger, Chocolat, Crêpe, Gaufre, Lasagnes, Sandwich, Omelette, Raclette, Couscous, Tartiflette'),
  ...K('🌍 Pays', 'Australie, Brésil, Japon, Canada, Mexique, Égypte, Italie, Allemagne, Portugal, Argentine, Norvège, Maroc'),
  ...K('🏙️ Ville de France', 'Marseille, Toulouse, Bordeaux, Strasbourg, Montpellier, Lille, Nantes, Grenoble'),
  ...K('⚽ Sport', 'Football, Basketball, Natation, Escalade, Badminton, Équitation, Gymnastique, Handball, Skateboard, Judo'),
  ...K('🦸 Personnage', 'Pikachu, Spider-Man, Astérix, Cendrillon, Shrek, Olaf, Mickey, Sonic, Batman, Raiponce, Simba, Woody'),
  ...K('🎮 Jeu vidéo', 'Minecraft, Fortnite, Tetris, Zelda, Mario Kart, Among Us, Roblox, Pokémon'),
  ...K('🎵 Instrument', 'Guitare, Violon, Trompette, Batterie, Accordéon, Saxophone, Harpe, Xylophone'),
  ...K('🏫 À l’école', 'Cartable, Trousse, Récréation, Cantine, Tableau, Dictée, Calculatrice, Gomme'),
  ...K('🏠 Dans la maison', 'Frigo, Canapé, Télévision, Baignoire, Escalier, Aspirateur, Lampe, Oreiller'),
  ...K('🚀 Transport', 'Hélicoptère, Sous-marin, Montgolfière, Trottinette, Bateau, Fusée, Tracteur, Ambulance'),
  ...K('🌦️ Nature et météo', 'Arc-en-ciel, Tornade, Volcan, Cascade, Orage, Flocon, Désert, Forêt'),
  ...K('🎉 Fête', 'Anniversaire, Halloween, Carnaval, Noël, Bougie, Cadeau, Déguisement, Confettis'),
  ...A('🎬 Film', 'Titanic, Inception, Gladiator, Interstellar, Intouchables, Avatar, Matrix'),
  ...A('📺 Série', 'Friends, Kaamelott, Stranger Things, Breaking Bad, La Casa de papel, Lupin'),
  ...A('🎤 Artiste', 'Stromae, Angèle, Aya Nakamura, Orelsan, Jul, Rihanna, Beyoncé, Eminem'),
  ...A('⚽ Footballeur', 'Mbappé, Zidane, Griezmann, Ronaldo, Messi, Benzema, Neymar, Haaland'),
  ...A('🏛️ Personnage historique', 'Napoléon, Charlemagne, Cléopâtre, Jeanne d’Arc, Louis XIV, Vercingétorix, Einstein'),
  ...A('🧠 Mot compliqué', 'Anticonstitutionnellement, Onomatopée, Pléonasme, Hippopotomonstrosesquippedaliophobie, Chrysanthème, Abasourdi'),
  ...A('💼 Métier', 'Boulanger, Pompier, Astronaute, Chirurgien, Vétérinaire, Architecte, Journaliste, Plombier'),
];
