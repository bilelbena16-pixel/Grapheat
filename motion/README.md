# Graph'Eat — pub motion 3D « Menu board animé » (1080×1920, 30 fps, 25 s)

Remotion + @remotion/three + react-three-fiber + drei + postprocessing (DepthOfField, Bloom, Vignette)
+ @remotion/motion-blur. Tout est piloté par `useCurrentFrame()`. Timing unique : `src/timeline.json`
(vidéo ET son s'y calent, coupes sur les temps à 110 bpm).

## Sur le Mac
```bash
cd motion
npm install
# Facultatif : déposer ici les fichiers qui ne sont pas dans le dépôt
#   assets/Craze.otf                      (sinon lu dans ~/Library/Fonts/Craze.otf)
#   assets/TOUKROUSTY_01_Krousty.mp4 / _02_Burgers.mp4 / _03_Wraps.mp4
#     (sinon lus dans ~/Desktop/TOUKROUSTY/TOUKROUSTY_MP4_FINAL/)
npm run assets    # extrait les vidéos en images, copie polices/logo/menus (+ dossiers GRAPH'UP/CLIENT s'ils existent)
npm run sound     # régénère public/sound.wav (kicks, whooshs, impacts)
npm run studio    # prévisualiser
npm run stills    # images clés dans stills/
npm run render    # out/GRAPHEAT_MOTION_3D.mp4  (--gl=angle)
npm run deliver   # copie dans ~/Desktop/PUBGRAPHEAT 2027/CAMPAGNE JANVIER/
```
`npm run assets` affiche ce qu'il a trouvé. Une vidéo absente est remplacée par un panoramique
d'un de tes menu boards (marqué PLACEHOLDER), et sans Craze les titres passent en Lemon Milk.

## Scènes (`src/scenes`)
1. Écran TV 3D, menu figé désaturé — « RESTAURATEUR, TA CARTE EST FIGÉE ? »
2. Whip pan (flou de mouvement), vidéo Krousty, orbite — « FAIS-LA BOUGER. »
3. Plongée macro dans la dalle jusqu'au plat, flash
4. 80 % (Yodeck 2022) → 30 % (Commercial Integrator), mur 3D de menus flou
5. Fond #E3150F, « ANIMÉ » en contour qui défile, écrans qui volent et s'empilent — « +100 PROJETS RÉALISÉS »
6. Wraps + RegalFood inclinés — « UNE CARTE QUI DONNE FAIM. » (FAIM coule)
7. Logo, MENU BOARD ANIMÉ, 90 € (150 € barré), bloc WhatsApp, DM — tenu ~2,8 s
