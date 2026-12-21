
import "./sub-admin-api.js";

import * as AdminAuth from "./sub-admin-auth.js";
import * as AdminNavigation from "./sub-admin-navigation.js";
import * as AdminComponents from "./sub-admin-components.js";

import { canAccessPage } from "./utils/permissions.js";
import { showToast } from "./components/toast.js";

window.AdminAuth = AdminAuth;
window.AdminComponents = AdminComponents;
window.AdminNavigation = AdminNavigation;

const PAGE_REGISTRY = {
    vehicles: () => import("./pages/vehicles.js"),
    bookings: () => import("./pages/bookings.js"),
    "booking-details": () => import("./pages/booking-details.js"),
    customers: () => import("./pages/customers.js"),
    destinations: () => import("./pages/destinations.js"),
    messages: () => import("./pages/messages.js"),
    support: () => import("./pages/support.js")
};

const PUBLIC_PAGES = new Set([
    "login",
    "offline",
    "unauthorized"
]);

function showApplicationError(message) {
    const main = document.querySelector("main") || document.body;

    let alert = document.getElementById("adminApplicationError");

    if (!alert) {
        alert = document.createElement("div");
        alert.id = "adminApplicationError";
        alert.className = "alert alert-error";
        alert.setAttribute("role", "alert");
        main.prepend(alert);
    }

    alert.textContent = message;
    alert.hidden = false;
}

function initializeLoginPage() {
    const form = document.getElementById("adminLoginForm");

    if (!form || form.dataset.initialized === "true") {
        return;
    }

    form.dataset.initialized = "true";

    const emailInput = document.getElementById("adminEmail");
    const passwordInput = document.getElementById("adminPassword");
    const submitButton = document.getElementById("adminLoginButton");
    const alert = document.getElementById("loginAlert");
    const loading = document.getElementById("loginLoadingMessage");
    const togglePassword = document.getElementById("toggleAdminPassword");

    togglePassword?.addEventListener("click", () => {
        const visible = passwordInput.type === "text";

        passwordInput.type = visible ? "password" : "text";
        togglePassword.textContent = visible ? "Show" : "Hide";
        togglePassword.setAttribute("aria-pressed", String(!visible));
        togglePassword.setAttribute(
            "aria-label",
            visible ? "Show password" : "Hide password"
        );
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!emailInput?.value.trim() || !passwordInput?.value) {
            if (alert) {
                alert.textContent = "Enter your email and password.";
                alert.hidden = false;
            }
            return;
        }

        if (submitButton) submitButton.disabled = true;
        if (loading) loading.hidden = false;
        if (alert) alert.hidden = true;

        try {
            await AdminAuth.login(
                emailInput.value.trim(),
                passwordInput.value
            );

            window.location.replace("bookings.html");
        } catch (error) {
            if (alert) {
                alert.textContent = error.message || "Unable to sign in.";
                alert.hidden = false;
            } else {
                showToast(error.message || "Unable to sign in.", "error");
            }
        } finally {
            if (submitButton) submitButton.disabled = false;
            if (loading) loading.hidden = true;
        }
    });
}

async function initializePage(pageName) {
    const loader = PAGE_REGISTRY[pageName];

    if (!loader) {
        showApplicationError(
            `No page controller is registered for "${pageName}".`
        );
        return;
    }

    const module = await loader();
    const initialize = module.default || module.initialize;

    if (typeof initialize !== "function") {
        throw new Error(`The ${pageName} page does not export an initializer.`);
    }

    await initialize();
}

async function bootstrap() {
    const pageName = document.body.dataset.page || "";

    if (PUBLIC_PAGES.has(pageName)) {
        if (pageName === "login") {
            initializeLoginPage();
        }

        return;
    }

    if (!PAGE_REGISTRY[pageName]) {
        showApplicationError("This page is not registered in the admin application.");
        return;
    }

    try {
        const user = await AdminAuth.restoreSession();

        if (!user) {
            throw new Error("Administrator session is required.");
        }

        if (!canAccessPage(user.role, pageName)) {
            window.location.replace("unauthorized.html");
            return;
        }

        AdminNavigation.initializeNavigation();
        AdminComponents.initializeSharedComponents();

        await initializePage(pageName);
    } catch (error) {
        console.error("Admin application initialization failed:", error);

        AdminAuth.clearSession();
        window.location.replace("login.html");
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
    bootstrap();
}
