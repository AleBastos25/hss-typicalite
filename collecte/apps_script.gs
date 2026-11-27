// Réception des données de l'expérience : chaque sauvegarde devient un fichier CSV dans un dossier Google Drive privé.
// Mise en place : voir collecte/README.md. Coller ce code dans https://script.google.com, puis Déployer → Application Web.
const FOLDER_ID = "COLLER_ICI_L_ID_DU_DOSSIER_DRIVE";

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (!body.data || body.data.length > 2e6) throw new Error("données absentes ou trop volumineuses");
  // Nom de fichier assaini : seulement lettres, chiffres, tiret, point, souligné.
  const name = String(body.filename).replace(/[^\w.-]/g, "_").slice(0, 80);
  const folder = DriveApp.getFolderById(FOLDER_ID);
  const same = folder.getFilesByName(name);
  if (same.hasNext()) same.next().setContent(body.data);  // sauvegardes cumulatives : on remplace
  else folder.createFile(name, body.data, MimeType.CSV);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
