const form = document.getElementById("modes");

chrome.storage.sync.get({ mode: "web" }).then(({ mode }) => {
  const radio = form.querySelector(`input[value="${mode}"]`);
  if (radio) radio.checked = true;
});

form.addEventListener("change", (event) => {
  if (event.target.name === "mode") {
    chrome.storage.sync.set({ mode: event.target.value });
  }
});
