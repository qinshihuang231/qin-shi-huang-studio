document.getElementById("year").textContent = new Date().getFullYear();

const SUPABASE_URL = "https://ljvdpistkrzqeabxwxjp.supabase.co";
const SUPABASE_KEY = "sb_publishable_L0L-Z5I-pnW1kVjjPzaNCA_m6sbt-qz";

const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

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
    contactStatus.textContent = `Preview received for ${name}. Saving inquiries to your database comes next.`;
    contactForm.reset();
  });
}

const modal = document.getElementById("auth-modal");
const openAuthBtn = document.getElementById("open-auth-btn");
const closeAuthBtn = document.getElementById("close-auth-btn");
const authForm = document.getElementById("auth-form");
const signupBtn = document.getElementById("signup-btn");
const logoutBtn = document.getElementById("logout-btn");
const authStatus = document.getElementById("auth-status");
const authUserBanner = document.getElementById("auth-user-banner");
const workspaceBadge = document.getElementById("workspace-badge");
const labelMessages = document.getElementById("label-messages");
const labelOrders = document.getElementById("label-orders");
const labelInvoices = document.getElementById("label-invoices");

function updateAuthUI(user) {
  if (user) {
    if (openAuthBtn) openAuthBtn.textContent = "Signed In";
    if (authUserBanner) authUserBanner.textContent = `Signed in as ${user.email}`;
    if (authForm) authForm.hidden = true;
    if (logoutBtn) logoutBtn.hidden = false;
    if (workspaceBadge) workspaceBadge.textContent = "SIGNED IN · DEMO DATA";
    if (labelMessages) labelMessages.textContent = "Demo counter (live DB next)";
    if (labelOrders) labelOrders.textContent = "Demo counter (live DB next)";
    if (labelInvoices) labelInvoices.textContent = "Demo counter (live DB next)";
  } else {
    if (openAuthBtn) openAuthBtn.textContent = "Account";
    if (authUserBanner) authUserBanner.textContent = "Sign in or create a free customer account powered by Supabase.";
    if (authForm) authForm.hidden = false;
    if (logoutBtn) logoutBtn.hidden = true;
    if (workspaceBadge) workspaceBadge.textContent = "DEMO PREVIEW";
    if (labelMessages) labelMessages.textContent = "Sample data (not live)";
    if (labelOrders) labelOrders.textContent = "Sample data (not live)";
    if (labelInvoices) labelInvoices.textContent = "Sample data (not live)";
  }
}

async function refreshSession() {
  if (!supabaseClient) return;
  const { data } = await supabaseClient.auth.getSession();
  updateAuthUI(data.session ? data.session.user : null);
}

if (openAuthBtn && modal) {
  openAuthBtn.addEventListener("click", () => {
    modal.hidden = false;
    if (authStatus) authStatus.textContent = "";
    refreshSession();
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

if (authForm && authStatus && supabaseClient) {
  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;
    authStatus.textContent = "Signing in...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      authStatus.textContent = `Sign-in error: ${error.message}`;
      return;
    }

    updateAuthUI(data.user);
    authStatus.textContent = "Signed in successfully.";
    authForm.reset();
  });
}

if (signupBtn && authStatus && supabaseClient) {
  signupBtn.addEventListener("click", async () => {
    const email = document.getElementById("auth-email").value.trim();
    const password = document.getElementById("auth-password").value;

    if (!email || password.length < 6) {
      authStatus.textContent = "Enter a valid email and a password of at least 6 characters.";
      return;
    }

    authStatus.textContent = "Creating account...";
    const { data, error } = await supabaseClient.auth.signUp({ email, password });
    if (error) {
      authStatus.textContent = `Sign-up error: ${error.message}`;
      return;
    }

    if (data.session && data.user) {
      updateAuthUI(data.user);
      authStatus.textContent = "Account created and signed in.";
    } else {
      authStatus.textContent = "Account created! Check your email to confirm if email verification is enabled.";
    }
    authForm.reset();
  });
}

if (logoutBtn && authStatus && supabaseClient) {
  logoutBtn.addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
    updateAuthUI(null);
    authStatus.textContent = "Signed out.";
  });
}

document.querySelectorAll(".select-plan-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const planName = button.getAttribute("data-plan");
    if (modal) {
      modal.hidden = false;
      if (authStatus) {
        authStatus.textContent = `Selected ${planName} plan. Sign in or create an account first.`;
      }
    }
  });
});

if (supabaseClient) {
  refreshSession();
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    updateAuthUI(session ? session.user : null);
  });
}
