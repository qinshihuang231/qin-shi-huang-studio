document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("demo-button").addEventListener("click", () => {
  document.getElementById("assistant-message").textContent =
    "Sample task: I can help draft a customer reply, organize an order, or prepare an invoice. Live AI features are not connected in this prototype yet.";
});
