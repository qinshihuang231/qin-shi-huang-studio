document.getElementById("year").textContent = new Date().getFullYear();

const SUPABASE_URL = "https://ljvdpistkrzqeabxwxjp.supabase.co";
const SUPABASE_KEY = "sb_publishable_L0L-Z5I-pnW1kVjjPzaNCA_m6sbt-qz";

const supabaseClient = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

let currentUser = null;

const assistantMessage = document.getElementById("assistant-message");
const demoButton = document.getElementById("demo-button");

const sampleTasks = [
  "Sample reply drafted: \"Thank you for contacting QINSHI AI GLOBAL. Your order is being prepared and we will share an update shortly.\" (Demo preview — live AI not connected yet.)",
  "Sample order note organized: Priority order flagged for confirmation and invoice check. (Demo preview — live AI not connected yet.)",
  "Sample invoice summary prepared: 1 service package ready for review. (Demo preview — live AI not connected yet.)"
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
    contactStatus.textContent = `Preview received for ${name}.`;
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
const liveActionsPanel = document.getElementById("live-actions-panel");
const countMessages = document.getElementById("count-messages");
const countOrders = document.getElementById("count-orders");
const countInvoices = document.getElementById("count-invoices");
const labelMessages = document.getElementById("label-messages");
const labelOrders = document.getElementById("label-orders");
const labelInvoices = document.getElementById("label-invoices");

function formatTwoDigits(num) {
  return String(num).padStart(2, "0");
}

async function loadLiveCounts() {
  if (!supabaseClient || !currentUser) return;

  const [msgRes, ordRes, invRes] = await Promise.all([
    supabaseClient.from("messages").select("id", { count: "exact", head: true }),
    supabaseClient.from("orders").select("id", { count: "exact", head: true }),
    supabaseClient.from("invoices").select("id", { count: "exact", head: true })
  ]);

  if (!msgRes.error && countMessages) {
    countMessages.textContent = formatTwoDigits(msgRes.count || 0);
  }
  if (!ordRes.error && countOrders) {
    countOrders.textContent = formatTwoDigits(ordRes.count || 0);
  }
  if (!invRes.error && countInvoices) {
    countInvoices.textContent = formatTwoDigits(invRes.count || 0);
  }
}

function updateAuthUI(user) {
  currentUser = user;
  if (user) {
    if (openAuthBtn) openAuthBtn.textContent = "Signed In";
    if (authUserBanner) authUserBanner.textContent = `Signed in as ${user.email}`;
    if (authForm) authForm.hidden = true;
    if (logoutBtn) logoutBtn.hidden = false;
    if (liveActionsPanel) liveActionsPanel.hidden = false;
    if (workspaceBadge) workspaceBadge.textContent = "LIVE DATABASE";
    if (labelMessages) labelMessages.textContent = "Saved in Supabase";
    if (labelOrders) labelOrders.textContent = "Saved in Supabase";
    if (labelInvoices) labelInvoices.textContent = "Saved in Supabase";
    loadLiveCounts();
  } else {
    if (openAuthBtn) openAuthBtn.textContent = "Account";
    if (authUserBanner) authUserBanner.textContent = "Sign in or create a free customer account powered by Supabase.";
    if (authForm) authForm.hidden = false;
    if (logoutBtn) logoutBtn.hidden = true;
    if (liveActionsPanel) liveActionsPanel.hidden = true;
    if (workspaceBadge) workspaceBadge.textContent = "DEMO PREVIEW";
    if (countMessages) countMessages.textContent = "12";
    if (countOrders) countOrders.textContent = "08";
    if (countInvoices) countInvoices.textContent = "05";
    if (labelMessages) labelMessages.textContent = "Sample data (not live)";
    if (labelOrders) labelOrders.textContent = "Sample data (not live)";
    if (labelInvoices) labelInvoices.textContent = "Sample data (not live)";
  }
}

const recordTitleInput = document.getElementById("record-title");
const recordStatus = document.getElementById("record-status");
const addMessageBtn = document.getElementById("add-message-btn");
const addOrderBtn = document.getElementById("add-order-btn");
const addInvoiceBtn = document.getElementById("add-invoice-btn");

async function insertRecord(table) {
  if (!supabaseClient || !currentUser || !recordTitleInput || !recordStatus) return;
  const text = recordTitleInput.value.trim();
  if (!text) {
    recordStatus.textContent = "Enter a title or customer name first.";
    return;
  }

  recordStatus.textContent = "Saving...";
  let payload = { user_id: currentUser.id };

  if (table === "messages") {
    payload.customer_name = text;
    payload.body = "New customer inquiry";
  } else if (table === "orders") {
    payload.title = text;
    payload.status = "open";
  } else if (table === "invoices") {
    payload.invoice_number = text;
    payload.status = "unpaid";
  }

  const { error } = await supabaseClient.from(table).insert(payload);
  if (error) {
    recordStatus.textContent = `Error: ${error.message}`;
    return;
  }

  recordTitleInput.value = "";
  recordStatus.textContent = `Saved to ${table}!`;
  loadLiveCounts();
}

if (addMessageBtn) addMessageBtn.addEventListener("click", () => insertRecord("messages"));
if (addOrderBtn) addOrderBtn.addEventListener("click", () => insertRecord("orders"));
if (addInvoiceBtn) addInvoiceBtn.addEventListener("click", () => insertRecord("invoices"));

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
      authStatus.textContent = "Account created! Check your email to confirm.";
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
