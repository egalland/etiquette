# La Grande Traversée

**[Créer mes étiquettes cadeaux](https://egalland.github.io/etiquette/)**

[![Trois étiquettes de Noël illustrées avec une montgolfière, une tasse de chocolat et un chat dans un cadeau](docs/assets/apercu.jpg)](https://egalland.github.io/etiquette/)

Choisis un dessin pour chaque cadeau ou compose un paysage avec trois étiquettes côte à côte. Les 54 illustrations forment six panoramas, des Alpes à la côte boréale.

## Préparer une planche

1. Modifie les prénoms d’exemple ou utilise **Liste** pour coller les tiens. Une ligne par prénom suffit. Les touches **−** et **+** ajustent les quantités.
2. Clique sur une étiquette pour choisir et épingler une image. **Mélanger** renouvelle les dessins libres. La patte limite les tirages individuels et le mélange aux six dessins de chats pour le prénom concerné.
3. Pour garder les raccords du paysage, ouvre le menu **Les Alpes** ou **Panoramas**. Choisis une planche complète ou **Mélanger par rangée**. Ce choix s’applique à la page affichée.
4. Adapte ou supprime le texte « Joyeux Noël ». Télécharge le PDF et imprime-le en **A4 paysage à 100 %**, en recto simple.

Une planche contient au maximum neuf étiquettes de **9 × 6 cm**. Des repères dans les marges indiquent les coupes. Les pointillés sont facultatifs.

## Données et mode hors ligne

Le navigateur compose le PDF et enregistre la liste des prénoms sur cet appareil lorsque le stockage local est disponible. L’application n’envoie ni les prénoms ni les PDF au serveur. Sur un appareil partagé, clique sur **Réinitialiser** puis recharge la page pour vider l’historique des modifications.

Après la première visite, attends que **Disponible hors ligne** apparaisse en bas de page avant de couper la connexion. Le navigateur peut supprimer les fichiers en cache si son stockage est effacé.

## Développement

Le dossier [docs](docs/) contient le site statique. GitHub Pages le sert depuis la branche `main` sous `/etiquette/`. Pour le lancer en local, exécute cette commande depuis la racine du dépôt.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Ouvre ensuite [l’atelier en local](http://127.0.0.1:8080/). Le chargement de la matrice PDF nécessite HTTP. Après une modification du site, incrémente le numéro de version du cache dans [sw.js](docs/sw.js) puis ferme les anciens onglets pour activer la nouvelle version.

- [atelier.js](docs/atelier.js) gère les prénoms, les tirages, les épingles et l’historique.
- [impression.js](docs/impression.js) calcule la typographie et génère les pages PDF.
- [illustrations](illustrations/) contient les dessins vectoriels et les outils qui produisent la galerie.

Les ressources déjà générées sont incluses. Pour redessiner les illustrations, utilise Python 3.10 ou plus récent avec la commande `pdftoppm` de Poppler disponible dans le chemin d’exécution.

```sh
python -m pip install -r illustrations/requirements.txt
python illustrations/generate.py
python illustrations/preview.py
```

Lance `node --test` avec Node.js 20 ou plus récent pour contrôler le catalogue, la composition des prénoms, les PDF et les ressources hors ligne.

## Ressources intégrées

L’export utilise [pdf-lib 1.17.1](https://github.com/Hopding/pdf-lib) sous [licence MIT](docs/assets/vendor/pdf-lib.LICENSE.md). Les polices [Fraunces](docs/assets/fonts/OFL-Fraunces.txt), [Outfit](docs/assets/fonts/OFL-Outfit.txt) et [DM Sans](docs/assets/fonts/OFL-DM-Sans.txt) sont distribuées sous licence SIL Open Font License 1.1.
