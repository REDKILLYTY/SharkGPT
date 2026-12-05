(() => {
  const openButton = document.getElementById("sheam-poster-open");
  const dialog = document.getElementById("sheam-poster-dialog");
  const closeButton = dialog?.querySelector(".sheam-poster-close");

  if (!openButton || !dialog || !closeButton || typeof dialog.showModal !== "function") return;

  openButton.addEventListener("click", () => dialog.showModal());
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
