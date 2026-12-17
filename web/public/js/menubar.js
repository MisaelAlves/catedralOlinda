const body = document.body;
const sidebar = document.getElementById("sidebar");
const openButton = document.getElementById("open_btn");
const themeToggleButton = document.getElementById("theme_toggle");
const themeIcon = document.getElementById("theme_icon");
const themeLabel = document.getElementById("theme_label");
const pageTitle = document.getElementById("page_title");
const pageBadge = document.getElementById("page_badge");
const sideItems = document.querySelectorAll(".side-item");
const menuLinks = document.querySelectorAll(".side-item [data-view]");
const dashboardView = document.getElementById("view-dashboard");
const moduleView = document.getElementById("module_view");
const moduleFrame = document.getElementById("module_frame");
const pageContent = document.querySelector(".page_content");
const windowAppName = document.getElementById("window_app_name");
const windowViewName = document.getElementById("window_view_name");
const windowStatusChip = document.getElementById("window_status_chip");
const windowMinimizeButton = document.getElementById("window_minimize");
const windowMaximizeButton = document.getElementById("window_maximize");
const windowMaximizeIcon = document.getElementById("window_maximize_icon");
const windowCloseButton = document.getElementById("window_close");
const appBaseUrl = resolveAppBaseUrl();
let currentView = "dashboard";
let detachWindowStateListener = null;

const viewMeta = {
    dashboard: {
        title: "Assembléia de Deus",
        badge: "Painel inicial"
    },
    "cadastro-igreja": {
        title: "Cadastro de igreja",
        badge: "Modulo de cadastro",
        path: "cadastro-igreja.html"
    },
    "cadastro-membros": {
        title: "Cadastro membros",
        badge: "Modulo de cadastro",
        path: "cadastro-membros.html"
    },
    "consultar-igreja": {
        title: "Consultar igreja",
        badge: "Modulo de consulta",
        path: "consultar-igreja.html"
    },
    "consultar-membros": {
        title: "Consultar membros",
        badge: "Modulo de consulta",
        path: "consultar-membros.html"
    },
    "outras-consultas": {
        title: "Outras consultas",
        badge: "Consultas adicionais",
        path: "outras-consultas.html"
    },
    aniversariantes: {
        title: "Aniversariantes",
        badge: "Painel de aniversarios",
        path: "aniversariantes.html"
    },
    sobre: {
        title: "Sobre",
        badge: "Informacoes do sistema",
        path: "sobre.html"
    }
};

function resolveAppBaseUrl() {
    const currentScriptSrc = document.currentScript && document.currentScript.src;

    if (currentScriptSrc) {
        return new URL("../../", currentScriptSrc);
    }

    const currentPath = window.location.pathname.replace(/\\/g, "/");
    const relativeBase = currentPath.includes("/views/") ? "../" : "./";
    return new URL(relativeBase, window.location.href);
}

function isMobileViewport() {
    return window.matchMedia("(max-width: 820px)").matches;
}

function updateThemeButton() {
    const isDark = body.classList.contains("dark");

    if (themeIcon) {
        themeIcon.className = isDark ? "fa-solid fa-moon toggle_icon" : "fa-solid fa-sun toggle_icon";
    }

    if (themeLabel) {
        themeLabel.textContent = isDark ? "Tema escuro" : "Tema claro";
    }
}

function updateWindowState(isMaximized) {
    if (!windowMaximizeButton || !windowMaximizeIcon) {
        return;
    }

    windowMaximizeButton.setAttribute(
        "aria-label",
        isMaximized ? "Restaurar janela" : "Maximizar janela"
    );
    windowMaximizeButton.title = isMaximized ? "Restaurar" : "Maximizar";
    windowMaximizeIcon.className = isMaximized
        ? "fa-regular fa-window-restore"
        : "fa-regular fa-square";
}

function getCurrentTheme() {
    return body.classList.contains("dark") ? "dark" : "light";
}

function syncFrameTheme(theme) {
    if (!moduleFrame || !moduleFrame.contentWindow) {
        return;
    }

    moduleFrame.contentWindow.postMessage(
        {
            type: "apply-theme",
            theme
        },
        "*"
    );
}

function setFrameHeight(height) {
    if (!moduleFrame) {
        return;
    }

    moduleFrame.style.height = `${Math.max(height || 0, 720)}px`;
}

function applyTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    body.classList.remove("light", "dark");
    body.classList.add(safeTheme);
    localStorage.setItem("theme", safeTheme);
    updateThemeButton();
    syncFrameTheme(safeTheme);
}

function toggleTheme() {
    const nextTheme = body.classList.contains("dark") ? "light" : "dark";
    applyTheme(nextTheme);
}

async function loadElectronContext() {
    if (!window.electronAPI || typeof window.electronAPI.getAppInfo !== "function") {
        return;
    }

    try {
        const appInfo = await window.electronAPI.getAppInfo();
        body.dataset.runtime = "electron";
        if (windowAppName) {
            // windowAppName.textContent = appInfo.name || "AD Catedral";
            windowAppName.textContent =  "Catedral em Olinda";

        }
        console.info(`Electron ${appInfo.version} em ${appInfo.platform}`);

        if (typeof window.electronAPI.getWindowState === "function") {
            const windowState = await window.electronAPI.getWindowState();
            updateWindowState(Boolean(windowState && windowState.isMaximized));
        }

        if (typeof window.electronAPI.onWindowStateChange === "function") {
            detachWindowStateListener = window.electronAPI.onWindowStateChange((payload) => {
                updateWindowState(Boolean(payload && payload.isMaximized));
            });
        }
    } catch (error) {
        console.error("Nao foi possivel carregar os dados do Electron.", error);
    }
}

function setActiveMenu(viewName) {
    sideItems.forEach((item) => {
        const link = item.querySelector("[data-view]");
        item.classList.toggle("active", link && link.dataset.view === viewName);
    });
}

function setPageHeader(viewName) {
    const safeView = viewMeta[viewName] ? viewName : "dashboard";

    if (pageTitle) {
        pageTitle.textContent = viewMeta[safeView].title;
    }

    if (pageBadge) {
        pageBadge.textContent = viewMeta[safeView].badge;
    }

    if (windowViewName) {
        windowViewName.textContent = viewMeta[safeView].title;
    }

    if (windowStatusChip) {
        windowStatusChip.querySelector("span").textContent = viewMeta[safeView].badge;
    }
}

function showDashboard() {
    dashboardView.classList.add("active");
    moduleView.classList.remove("active");
    if (pageContent) {
        pageContent.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function showModuleShell() {
    dashboardView.classList.remove("active");
    moduleView.classList.add("active");
}

function buildModuleUrl(fileName) {
    const url = new URL(`views/${fileName}`, appBaseUrl);
    url.searchParams.set("theme", getCurrentTheme());
    return url.toString();
}

function loadModule(viewName) {
    const meta = viewMeta[viewName];

    if (!meta || !meta.path || !moduleFrame) {
        return;
    }

    showModuleShell();

    moduleFrame.onload = () => {
        syncFrameTheme(getCurrentTheme());
        if (pageContent) {
            pageContent.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    moduleFrame.onerror = () => {
        console.error(`Erro ao carregar o modulo ${meta.path}`);
    };

    moduleFrame.src = buildModuleUrl(meta.path);
}

function setActiveView(viewName, updateHash = true) {
    const safeView = viewMeta[viewName] ? viewName : "dashboard";

    if (safeView === currentView && !updateHash) {
        return;
    }

    currentView = safeView;

    setActiveMenu(safeView);
    setPageHeader(safeView);

    if (updateHash) {
        window.location.hash = safeView;
    }

    if (safeView === "dashboard") {
        showDashboard();
        return;
    }

    loadModule(safeView);
}

if (openButton && sidebar) {
    openButton.addEventListener("click", () => {
        if (isMobileViewport()) {
            sidebar.classList.toggle("mobile-menu-open");
            return;
        }

        sidebar.classList.toggle("collapsed");
    });
}

if (themeToggleButton) {
    themeToggleButton.addEventListener("click", () => {
        toggleTheme();
    });
}

menuLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        setActiveView(link.dataset.view);

        if (isMobileViewport()) {
            sidebar.classList.remove("mobile-menu-open");
        }
    });
});

document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-view-link]");

    if (trigger) {
        event.preventDefault();
        setActiveView(trigger.dataset.viewLink);
    }

    if (
        isMobileViewport() &&
        sidebar &&
        sidebar.classList.contains("mobile-menu-open") &&
        !event.target.closest("#sidebar")
    ) {
        sidebar.classList.remove("mobile-menu-open");
    }
});

window.addEventListener("hashchange", () => {
    const hashView = window.location.hash.replace("#", "");

    if (hashView) {
        setActiveView(hashView, false);
    }
});

window.addEventListener("resize", () => {
    if (!isMobileViewport()) {
        sidebar.classList.remove("mobile-menu-open");
    }

    syncFrameTheme(getCurrentTheme());
});

window.addEventListener("message", (event) => {
    if (event.source === moduleFrame.contentWindow && event.origin === window.location.origin && event.data?.type === "cadastro-confirmado") {
        setActiveView("dashboard");
        return;
    }

    if (!event.data || event.data.type !== "module-height") {
        return;
    }

    setFrameHeight(event.data.height);
});

window.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem("theme");
    applyTheme(savedTheme === "dark" ? "dark" : "light");
    loadElectronContext();

    const initialView = window.location.hash.replace("#", "") || "dashboard";
    setActiveView(initialView, false);
});

if (windowMinimizeButton) {
    windowMinimizeButton.addEventListener("click", () => {
        if (window.electronAPI && typeof window.electronAPI.minimizeWindow === "function") {
            window.electronAPI.minimizeWindow();
        }
    });
}

if (windowMaximizeButton) {
    windowMaximizeButton.addEventListener("click", () => {
        if (window.electronAPI && typeof window.electronAPI.maximizeWindow === "function") {
            window.electronAPI.maximizeWindow();
        }
    });
}

if (windowCloseButton) {
    windowCloseButton.addEventListener("click", () => {
        if (window.electronAPI && typeof window.electronAPI.closeWindow === "function") {
            window.electronAPI.closeWindow();
        }
    });
}

window.addEventListener("beforeunload", () => {
    if (typeof detachWindowStateListener === "function") {
        detachWindowStateListener();
    }
});
