document.getElementById('searchForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const q = document.getElementById('searchInput').value.trim();
  if (!q) {
    document.getElementById('searchInput').focus();
    return;
  }
  alert('La ricerca di "' + q + '" sarà attivata quando collegheremo il database dei necrologi. Questa versione è una demo grafica.');
});
