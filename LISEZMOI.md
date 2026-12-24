# La Récré — installation

Adresse du jeu : https://germyzzr.github.io/la-recre/ (mise à jour automatique depuis ce dépôt).

## 1. Mettre le jeu en ligne (gratuit)
1. Sur github.com, crée un dépôt public nommé `la-recre`.
2. « Add file » → « Upload files » : dépose **tous** les fichiers de ce dossier (index.html, peerjs.min.js, sw.js, manifest.json, les deux icônes), puis « Commit ».
3. Settings → Pages → Source « Deploy from a branch », branche `main`, dossier `/ (root)` → Save.
4. Une minute plus tard : `https://<ton-pseudo>.github.io/la-recre/`.

(Netlify marche aussi : glisse le dossier sur app.netlify.com/drop.)

## 2. L'installer sur téléphone ou tablette
Ouvre l'adresse dans Chrome → menu ⋮ → « Ajouter à l'écran d'accueil ».
Le jeu s'ouvre en plein écran. Seul et à plusieurs sur le même écran, il marche sans connexion.

## 3. Jouer
- **Sur un seul écran** : chaque joueur prend un coin (Rouge en bas à gauche, Bleu en haut à droite, Vert en haut à gauche, Jaune en bas à droite) et appuie sur son gros bouton.
- **Sticks** : dans Serpents, Pong, Autos tamponneuses, Air hockey et Bris de Briques, pose le doigt dans ton coin et fais-le glisser comme un joystick.
- **Billes** : dans le Mixeur de billes, lance d'une pichenette depuis ton coin (pose le doigt, glisse vite vers la table).
- **Labyrinthe** : en solo sur l'appareil, ou à plusieurs en ligne (chacun son téléphone). Choisis « Incliner » pour piloter en penchant l'appareil (posé à plat au départ : la position de départ sert de zéro).
- **Voix** : Dégaine et les jeux Face à face parlent si le son est activé (voix française du téléphone).
- **Sur PC (clavier, souris, écran tactile)** :
  - Boutons : joueur 1 Espace, joueur 2 Entrée, joueur 3 H, joueur 4 0 du pavé numérique ; seul, un clic n'importe où suffit.
  - Sticks : joueur 1 Z Q S D (W A S D en QWERTY), joueur 2 flèches, joueur 3 I J K L, joueur 4 pavé 8 4 5 6 ; ou cliquer-glisser.
  - Raquettes, maillets (Pong, Air hockey, ping-pong, tennis…) : la raquette suit la souris, ou Z Q S D / flèches.
  - Cartes, Mahjong, Puissance 4… : clic. Billes : clic sur la bille puis geste rapide.
  - Beach-volley : J1 Q/D bouger, Z sauter, Espace frapper ; J2 ← → bouger, ↑ sauter, Entrée frapper.
  - Labyrinthe : flèches ou Z Q S D (pas de gyroscope sur PC). Échap = pause.
- **En ligne** : l'un fait « Créer une partie », un code de 4 lettres s'affiche, les autres font « Rejoindre ». Sans compte. Chacun voit son coin en bas de son écran.
  Si la connexion échoue en 4G/5G, passez tous en Wi-Fi (certains opérateurs bloquent les connexions directes).

## Paysage
Le Beach-volley, les jeux de cartes et le Mahjong se jouent en paysage : tourne le téléphone (l'appli installée bascule toute seule quand c'est possible). Les jeux de groupe restent carrés et s'adaptent aux deux sens.

## 4. Partager le jeu
Dans l'appli : ⚙️ Paramètres → « Partager La Récré » : QR code à scanner, WhatsApp, SMS, e-mail ou lien à copier. L'adresse se remplit toute seule dans la version installée.
Pour une partie en ligne, le bouton « 📤 Inviter » de la salle d'attente envoie un lien qui ouvre directement la partie avec son code.

## 5. Garder les profils
Joueurs → Exporter → copier le code, puis Joueurs → Importer sur l'autre appareil.

## 6. Mettre à jour
Remplace les fichiers sur GitHub et change `recre-v7` en `recre-v8` (etc.) dans `sw.js`. Les profils ne sont pas touchés.

## Crédits
- Images des coloriages : composées à partir des Fluent Emoji de Microsoft (licence MIT).
