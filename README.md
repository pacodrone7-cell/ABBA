# ✅ TaskMaster — Gestionnaire de tâches quotidiennes

## Structure du projet

```
taskmaster/
├── index.html        ← Page principale
├── css/
│   └── style.css     ← Tous les styles (thème sombre élégant)
├── js/
│   └── main.js       ← Toute la logique (localStorage, filtres, CRUD)
└── README.md
```

## Lancer en local (VS Code)

1. Ouvrir le dossier `taskmaster/` dans **VS Code**
2. Installer l'extension **Live Server** (si pas déjà installée)
3. Clic droit sur `index.html` → **"Open with Live Server"**
4. Le site s'ouvre sur → `http://127.0.0.1:5500`

> ⚠️ Ne pas ouvrir `index.html` directement dans le navigateur (double-clic),  
> sinon le localStorage ne fonctionnera pas. Toujours utiliser Live Server.

## Fonctionnalités

### 📋 Gestion des tâches
- ✅ Créer, modifier, supprimer des tâches
- ✅ Titre, description, catégorie, priorité, échéance
- ✅ Marquer une tâche comme urgente
- ✅ Changer le statut : À faire → En cours → Terminée
- ✅ Double-clic sur une carte pour avancer son statut

### 📊 Vues
- ✅ **Vue Kanban** : 3 colonnes (À faire / En cours / Terminée)
- ✅ **Vue Liste** : toutes les tâches en tableau

### 🔍 Filtres
- ✅ Filtrer par statut (chips rapides en haut)
- ✅ Filtrer par catégorie (sidebar)
- ✅ Recherche en temps réel par titre

### 📁 Catégories
- 💼 Travail
- 🏠 Personnel
- ❤️ Santé
- 🛒 Courses
- ✨ Autre

### 💾 Persistance
- Les tâches sont sauvegardées dans le **localStorage** du navigateur
- Elles restent même après fermeture du navigateur

## Raccourcis
- `Echap` → Fermer la modal
- Double-clic sur une carte → Avancer le statut

## Personnaliser les couleurs
Dans `css/style.css`, modifier les variables :
```css
:root {
  --accent: #6C63FF;   /* Couleur principale (violet) */
  --green:  #34D399;   /* Tâches terminées */
  --red:    #F87171;   /* Urgentes / suppression */
  --bg:     #0D0F14;   /* Fond principal */
}
```
