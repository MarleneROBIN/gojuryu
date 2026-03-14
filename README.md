# 剛柔流 GOJU-RYU Plateau
## Application PWA – Karaté Club Tremblay en France

---

## 📱 Installation sur mobile

### Android (Chrome)
1. Ouvrez l'application dans Chrome
2. Appuyez sur le menu ⋮ (3 points)
3. Sélectionnez **"Ajouter à l'écran d'accueil"**
4. Confirmez → l'icône apparaît sur votre écran

### iOS (Safari)
1. Ouvrez l'application dans Safari
2. Appuyez sur le bouton **Partager** (carré avec flèche)
3. Sélectionnez **"Sur l'écran d'accueil"**
4. Confirmez → l'icône apparaît sur votre écran

---

## 🚀 Démarrage rapide

### Fichiers inclus
- `index.html` – Application principale
- `app.js` – Logique métier JavaScript
- `manifest.json` – Configuration PWA
- `sw.js` – Service Worker (fonctionnement hors-ligne)

### Hébergement
Pour une PWA complète, hébergez les fichiers sur un serveur HTTPS :
- GitHub Pages (gratuit)
- Netlify (gratuit)
- Tout hébergeur web avec HTTPS

---

## 📖 Guide d'utilisation

### 1. Joueurs
- **Générer** : Créez automatiquement 16 joueurs Senior pour tester
- **Importer** : Chargez un fichier CSV (colonnes: Nom;Prénom;DateNaissance;Catégorie;Ceinture;Sexe;Club)
- **Ajouter** : Saisissez manuellement un joueur
- **Filtrer** : Recherche par nom, catégorie, club, sexe
- **Trier** : Cliquez sur les en-têtes de colonnes
- **Supprimer** : Unitairement ou par sélection multiple

### Format CSV exemple:
```
MARTIN;Jean;1995-03-15;Senior;noire;M;Goju-Ryu Tremblay
DUPONT;Marie;1998-07-22;Senior;marron;F;Shotokan Paris
```

### 2. Tableau
- Cliquez **Générer tableau** une fois les joueurs chargés
- Chaque catégorie a son propre tableau éliminatoire
- La répartition évite (dans la mesure du possible) les confrontations intra-club au 1er tour
- Cliquez sur un match pour saisir le résultat
- Les joueurs avec BYE passent automatiquement au tour suivant

### 3. Tatamis
- Configurez les **3 arbitres** via le bouton ⚙ en haut
- Les 2 tatamis affichent le prochain combat disponible
- Cliquez sur les boutons d'arbitre pour enregistrer les votes
- Le vainqueur est désigné par **majorité (2 arbitres sur 3)**
- Cliquez **Valider** pour confirmer et avancer le tableau

### 4. Historique
- Consultez tous les combats terminés
- Filtrez par tour ou catégorie

### 5. Palmarès
- Affiche le podium (🥇🥈🥉) par catégorie
- Disponible dès que la finale est jouée

---

## 💾 Données
- Sauvegarde automatique dans le navigateur (localStorage)
- Export JSON via ⚙ Paramètres
- Import/restauration possible

---

## 🔧 Personnalisation
Modifiez dans `app.js` :
- `CLUBS` : liste des clubs participants
- `CATEGORIES` : catégories d'âge
- `BELTS` : couleurs de ceinture

---

*GOJU-RYU Plateau v1.0 · Karaté Club Tremblay en France*
