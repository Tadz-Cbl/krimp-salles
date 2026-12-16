# KrimpOS, démo de l'espace salles

Démo cliquable de l'espace que Krimp propose aux salles d'escalade : https://athaus45.github.io/krimp-salles/

Toutes les données sont des exemples. Rien n'est enregistré ni envoyé : recharger la page remet la démo à zéro.

## Réglages par l'adresse

- `?salle=Nom` affiche le nom d'une salle
- `?l=en` passe la démo en anglais

## Lancer en local

Site statique, sans installation ni build :

```bash
python3 -m http.server 8123
```

Puis ouvrir http://127.0.0.1:8123/

`outils/murs.mjs` redessine les images de murs (Node et Google Chrome).

## Crédits

Polices Archivo et Big Shoulders, sous licence SIL Open Font License 1.1 : https://openfontlicense.org
