# Compteur de jeux

Un seul code pour trois formats : application Android, application iOS et version web installable.

| Dossier | Contenu |
|---|---|
| `www` | l'application elle-même ; c'est ici qu'on la modifie |
| `android`, `ios` | les projets natifs (Capacitor 9) |
| `.github/workflows` | la fabrication automatique sur GitHub |

Au premier lancement, l'application est vide : les parties enregistrées dans Claude ne sont pas transférées. La saisie manuelle fonctionne sans aucun compte ni serveur.

## Étape 1 : version web, sur iPhone et Android

C'est la voie la plus rapide, sans store ni ordinateur Apple.

1. Créez un dépôt GitHub et envoyez-y le contenu de ce dossier.
2. Dans le dépôt : Settings, Pages, Source : « GitHub Actions ». Avec un compte GitHub gratuit, le dépôt doit être public. Il ne contient aucun secret.
3. Dans Actions, lancez « Version web installable ». L'adresse s'affiche à la fin.
4. Ouvrez cette adresse sur le téléphone :
   - iPhone, dans Safari : Partager, puis « Sur l'écran d'accueil » ;
   - Android, dans Chrome : menu, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».

L'application s'ouvre ensuite en plein écran et fonctionne hors ligne, lecture photo comprise.

## Lecture photo du Uno et du 6 qui prend !

La lecture se fait dans l'appareil, sans serveur, sans compte et sans envoi de photo. `www/lecteur.js` repère, recadre et identifie les cartes ; `www/modele.js` et `www/modele-six.js` contiennent les modèles. Elle reconnaît le Uno classique, la face claire du Uno Flip et le 6 qui prend ! dans son dessin habituel en France (tête de bœuf bleue, gros chiffres arrondis), cartes posées côte à côte et photographiées d'au-dessus.

Le modèle du Uno est entraîné avec les photos annotées de [Uno_Card_detection](https://github.com/Stormynova/Uno_Card_detection) (licence MIT), qui regroupe « uno-dataset » de l'université de Trente (CC BY 4.0) et « unocardmodel_v3 » d'Ivan Moskalev (domaine public). Images recadrées et transformées pour l'entraînement.

Le modèle du 6 qui prend ! est entraîné sur des scènes fabriquées à partir d'une planche des 104 cartes du dépôt [aangeliayello/6nimmt](https://github.com/aangeliayello/6nimmt), qui n'indique pas de licence. Aucune image de carte n'est présente dans ce dépôt ni dans l'application. Le jeu est de Wolfgang Kramer, édité par Amigo et Gigamic : à garder pour un usage familial, et à revoir avant toute publication dans un store.

## Étape 3 : application Android

Créez la clé de signature une seule fois et gardez-la précieusement. Sans elle, vous ne pourrez plus mettre à jour l'application installée.

```
keytool -genkeypair -v -keystore compteur.jks -alias compteur -keyalg RSA -keysize 4096 -validity 10000
base64 -i compteur.jks | tr -d '\n' > cle.txt
```

1. Dans le dépôt : Settings, Secrets and variables, Actions. Créez `CLE_ANDROID` (contenu de `cle.txt`) et `CLE_MOT_DE_PASSE`, puis supprimez `cle.txt`.
2. Dans Actions, lancez « Application Android » et téléchargez `compteur-android`.
3. Ouvrez le fichier `.apk` sur le téléphone et autorisez l'installation. Le fichier `.aab` sert pour le Play Store.

Sans GitHub : installez Android Studio et Node 24, puis `npm ci`, `npx cap sync` et `npx cap open android`.

## Étape 4 : application iOS

Il faut un Mac avec Xcode et Node 24.

```
npm ci
npx cap sync ios
npx cap open ios
```

1. Dans Xcode, choisissez la cible App, puis Signing & Capabilities, et sélectionnez votre équipe (votre compte Apple).
2. Branchez l'iPhone, choisissez-le en haut de la fenêtre et lancez.

Avec un compte Apple gratuit, l'application expire au bout de 7 jours et il faut la réinstaller. L'Apple Developer Program permet une installation durable, TestFlight et l'App Store.

## Avant une publication sur les stores

- **Nom** : les noms des jeux (Uno, Skyjo, 6 qui prend !, Dékal, Flip 7, Capybaraka, Mille Bornes, Skull King, Papayoo, Les Cinq Rois, Le Baron, Pickomino, Skull, Got Five!) appartiennent à leurs éditeurs. Vérifiez ce que vous pouvez citer avant de publier. Le nom affiché se trouve dans `capacitor.config.json`, `www/manifest.webmanifest`, `www/index.html`, `android/app/src/main/res/values/strings.xml` et `ios/App/App/Info.plist`.
- **Identifiant** : `fr.jbenet.compteurcartes` devient définitif après la première publication.
- **Confidentialité** : préparez une politique de confidentialité (les photos ne quittent pas l'appareil), les fiches de données des stores et, pour iOS, un fichier `PrivacyInfo.xcprivacy`.

## Modifier l'application

Les jeux sont décrits dans l'objet `VER` de `www/index.html` : cartes, points, limite, sens du classement et règles. Les jeux à feuille commune (belote, coinche, tarot, Skull King, Skull, Got Five!) ont leur calcul dans `DEAL`.

Modifiez `www`, changez `VERSION` dans `www/sw.js`, puis envoyez vos changements sur GitHub : la version web se met à jour toute seule. Pour Android et iOS, lancez `npx cap sync` et refabriquez.
