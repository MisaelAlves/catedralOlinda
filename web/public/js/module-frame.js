function applyModuleTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    document.body.classList.remove("light", "dark");
    document.body.classList.add(safeTheme);
}

function getElectronAPI() {
    if (window.electronAPI) {
        return window.electronAPI;
    }

    try {
        if (window.parent && window.parent !== window && window.parent.electronAPI) {
            return window.parent.electronAPI;
        }
    } catch (error) {
        console.error("Nao foi possivel acessar a ponte do contexto pai.", error);
    }

    return null;
}

window.getElectronAPI = getElectronAPI;

function notifyParentHeight() {
    const height = Math.max(
        document.body ? document.body.scrollHeight : 0,
        document.documentElement ? document.documentElement.scrollHeight : 0,
        720
    );

    window.parent.postMessage(
        {
            type: "module-height",
            height
        },
        "*"
    );
}

function getInitialTheme() {
    const urlTheme = new URLSearchParams(window.location.search).get("theme");
    const savedTheme = localStorage.getItem("theme");
    return urlTheme || savedTheme || "light";
}

window.addEventListener("message", (event) => {
    if (!event.data || event.data.type !== "apply-theme") {
        return;
    }

    applyModuleTheme(event.data.theme);
    notifyParentHeight();
});

window.addEventListener("DOMContentLoaded", () => {
    applyModuleTheme(getInitialTheme());
    notifyParentHeight();
});

window.addEventListener("load", () => {
    notifyParentHeight();
});

window.addEventListener("resize", () => {
    notifyParentHeight();
});
