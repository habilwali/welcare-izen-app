// Handle TV remote "Back" key and keyboard Backspace
document.addEventListener("keydown", function (e) {
  const keyCode = e.keyCode;
  const key = e.key;

  if (keyCode === 10009 || key === "Backspace" || keyCode === 461) {
    // If you have a preview video running, stop it
    if (typeof stopPreview === "function") {
      stopPreview();
    }
    // Redirect to home page
    window.location.href = "home.html";
    return;
  }
});
