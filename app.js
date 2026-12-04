document.getElementById("year").textContent = new Date().getFullYear();

const assistantMessage = document.getElementById("assistant-message");
const demoButton = document.getElementById("demo-button");

const sampleTasks = [
  "Sample reply drafted: \"Thank you for contacting QINSHI AI GLOBAL. Your order is being prepared and we will share an update shortly.\" (Demo preview — live AI not connected yet.)",
  "Sample order note organized: Priority #08 flagged for confirmation and invoice check. (Demo preview — live database not connected yet.)",
  "Sample invoice summary prepared: 1 service package ready for review. (Demo preview — live billing not connected yet.)"
];

let taskIndex = 0;

if (demoButton && assistantMessage) {
  demoButton.addEventListener("click", () => {
    assistantMessage.textContent = sampleTasks[taskIndex % sampleTasks.length];
    taskIndex += 1;
  });
}

const monthlyBtn = document.getElementById("monthly-btn");
const annualBtn = document.getElementById("annual-btn");
const starterPrice = document.getElementById("price-starter");
const growthPrice = document.getElementById("price-growth");
const enterprisePrice = document.getElementById("price-enterprise");

function setBillingCycle(isAnnual) {
  if (monthlyBtn && annualBtn) {
    monthlyBtn.classList.toggle("active", !isAnnual);
    annualBtn.classList.toggle("active", isAnnual);
  }
  if (starterPrice && growthPrice && enterprisePrice) {
    starterPrice.textContent = isAnnual ? "$15" : "$19";
    growthPrice.textContent = isAnnual ? "$47" : "$59";
    enterprisePrice.textContent = isAnnual ? "$159" : "$199";
  }
}

if (monthlyBtn && annualBtn) {
  monthlyBtn.addEventListener("click", () => setBillingCycle(false));
  annualBtn.addEventListener("click", () => setBillingCycle(true));
}

const contactForm = document.getElementById("contact-form");
const contactStatus = document.getElementById("contact-status");

if (contactForm && contactStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    contactStatus.textContent = `Preview received for ${name}. Direct message delivery will connect when backend services are added.`;
    contactForm.reset();
  });
}

const modal = document.getElementById("auth-modal");
const openAuthBtn = document.getElementById("open-auth-btn");
const closeAuthBtn = document.getElementById("close-auth-btn");
const authForm = document.getElementById("auth-form");
const authStatus = document.getElementById("auth-status");

if (openAuthBtn && modal) {
  openAuthBtn.addEventListener("click", () => {
    modal.hidden = false;
    if (authStatus) authStatus.textContent = "";
  });
}

if (closeAuthBtn && modal) {
  closeAuthBtn.addEventListener("click", () => {
    modal.hidden = true;
  });
}

if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.hidden = true;
    }
  });
}

if (authForm && authStatus) {
  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    authStatus.textContent = `Account preview tested for ${email}. Real authentication and database storage come in a later stage.`;
    authForm.reset();
  });
}

document.querySelectorAll(".select-plan-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const planName = button.getAttribute("data-plan");
    if (modal) {
      modal.hidden = false;
      if (authStatus) {
        authStatus.textContent = `Selected ${planName} plan preview. Live checkout will be added later.`;
      }
    }
  });
});
