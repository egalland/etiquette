# La Grande Traversée

**[Créer mes étiquettes cadeaux](https://egalland.github.io/etiquette/)**

[![Le hibou de Twin Peaks, un détective de film noir et un chat en feutrine](docs/assets/apercu.jpg)](https://egalland.github.io/etiquette/)

Choisis un dessin par cadeau ou imprime un panorama de neuf étiquettes. Les trois dessins de chaque rangée forment un paysage continu. Les **108 illustrations** sont réparties en quatre thèmes.

| Thème | Panoramas | Dessins |
| --- | --- | ---: |
| [Hiver](https://egalland.github.io/etiquette/#hiver) | Les Alpes, Grand Nord, Côte boréale, Ville en fête, Le réveillon, Les animaux | 54 |
| [Twin Peaks](https://egalland.github.io/etiquette/#twin-peaks) | La vallée, La Chambre rouge | 18 |
| [Cinéma](https://egalland.github.io/etiquette/#cinema) | Le Palace, Plein Ouest, En orbite | 27 |
| [Kikalmo](https://egalland.github.io/etiquette/#kikalmo) | Au fil des mots | 9 |

Chacun de ces liens ouvre le choix des panoramas sans remplacer ta composition. Dans [Kikalmo](https://kikalmo.fr/), on retrouve des mots privés de leurs voyelles. Les trois devinettes de la planche reprennent cette idée.

## Préparer une planche

1. Modifie les prénoms d’exemple ou utilise **Liste** pour coller les tiens. Une ligne par prénom suffit. Les touches **−** et **+** ajustent les quantités.
2. Choisis un thème pour placer le premier panorama sur la page affichée. Les dessins épinglés restent en place. Clique sur le nom du panorama pour en choisir un autre ou pour **Mélanger par rangée** entre plusieurs panoramas.
3. Clique sur une étiquette pour choisir et épingler une image. Le dé de la galerie utilise la recherche en cours. **Mélanger** renouvelle les dessins libres de toutes les pages dans le thème actif. **Tous** rend les 108 dessins disponibles et laisse la feuille intacte.
4. Adapte ou supprime le texte « Joyeux Noël ». Télécharge le PDF et imprime-le en **A4 paysage à 100 %**, en recto simple.

Le bouton en forme de patte donne la priorité aux neuf illustrations de chats. Si le thème choisi ne contient aucun chat, le tirage reste dans ce thème. Les panoramas complets gardent toujours leur ordre.

Une planche contient au maximum neuf étiquettes de **9 × 6 cm**. Des repères dans les marges indiquent les coupes. Les pointillés sont facultatifs.

## Données et mode hors ligne

Le navigateur compose le PDF et enregistre la liste des prénoms sur cet appareil lorsque le stockage local est disponible. L’application n’envoie ni les prénoms ni les PDF au serveur. Sur un appareil partagé, clique sur **Réinitialiser** puis recharge la page pour vider l’historique des modifications.

Après la première visite, attends que **Disponible hors ligne** apparaisse en bas de page avant de couper la connexion. Le navigateur peut supprimer les fichiers en cache si son stockage est effacé.

## Développement

Le dossier [docs](docs/) contient le site statique. GitHub Pages le sert depuis la branche `main` sous `/etiquette/`. Pour le lancer en local, exécute cette commande depuis la racine du dépôt.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Ouvre ensuite [l’atelier en local](http://127.0.0.1:8080/). Le chargement de la matrice PDF nécessite HTTP.

À chaque publication, incrémente `revision` dans [sw.js](docs/sw.js) et reporte la même valeur dans les paramètres `?v=` de [index.html](docs/index.html) et [impression.js](docs/impression.js). Les anciennes versions du cache laissent ainsi passer les nouveaux fichiers. Les tests vérifient que le navigateur charge les scripts, le style et le PDF de la même édition.

- [atelier.js](docs/atelier.js) gère les prénoms, les épingles et l’historique.
- [collections.js](docs/collections.js) sélectionne les thèmes et compose les tirages par dessin ou par rangée.
- [impression.js](docs/impression.js) calcule la typographie et génère les pages PDF.
- [illustrations](illustrations/) contient les dessins vectoriels et les outils qui produisent la galerie.

Les ressources déjà générées sont incluses. Pour ajouter une planche, ajoute ses neuf scènes à la fin de [generate.py](illustrations/generate.py) avec sa palette et ses largeurs de texte. Conserve les indices précédents pour les compositions enregistrées. Mets à jour le nombre de bandes dans le cache et le nombre d’illustrations dans la page. Pour redessiner les illustrations, utilise Python 3.10 ou plus récent avec la commande `pdftoppm` de Poppler disponible dans le chemin d’exécution.

```sh
python -m pip install -r illustrations/requirements.txt
python illustrations/generate.py
python illustrations/preview.py
```

Lance `node --test` avec Node.js 20 ou plus récent pour contrôler le catalogue, la composition des prénoms, les PDF et les ressources hors ligne.

## Ressources intégrées

L’export utilise [pdf-lib 1.17.1](https://github.com/Hopding/pdf-lib) sous [licence MIT](docs/assets/vendor/pdf-lib.LICENSE.md). Les polices [Fraunces](docs/assets/fonts/OFL-Fraunces.txt), [Outfit](docs/assets/fonts/OFL-Outfit.txt) et [DM Sans](docs/assets/fonts/OFL-DM-Sans.txt) sont distribuées sous licence SIL Open Font License 1.1.
