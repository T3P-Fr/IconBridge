import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { I18nProvider } from "./i18n/I18nProvider";
import { applySystemAccent } from "./lib/theme";
import "./styles.css";

// Derive --system-accent-text (texte de contraste) des le chargement.
applySystemAccent();

/*
Point d'entree React.
StrictMode aide a reperer les effets instables pendant la migration.
*/
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <I18nProvider>
            <App />
        </I18nProvider>
    </StrictMode>
);
