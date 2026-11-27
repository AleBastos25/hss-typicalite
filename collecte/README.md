# Collecte des données (Google Apps Script → Google Drive)

L'expérience (GitHub Pages) envoie chaque sauvegarde à un petit script Google qui écrit un CSV dans un dossier Drive privé.
(DataPipe/OSF n'était plus utilisable : OSF ne permet plus de créer de projets.)

1. Créer un dossier Drive privé, copier son identifiant (la fin de l'URL `drive.google.com/drive/folders/<ID>`).
2. Sur https://script.google.com : *Nouveau projet*, coller `apps_script.gs`, remplacer `FOLDER_ID`.
3. *Déployer → Nouveau déploiement → Application Web* : exécuter en tant que **moi**, accès **Tout le monde** ; autoriser.
4. Copier l'URL `https://script.google.com/macros/s/.../exec` dans `docs/experiment/config.js` (`SAVE_URL`).

Récupération : télécharger le dossier Drive, mettre les fichiers réels dans `data/human/` (les `pilot_*` dans `data/pilot/`).
