import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { I18nProvider } from "./i18n/I18nProvider.jsx";
import "./styles.css";

/**
 * Point d'entree React.
 * StrictMode aide a reperer les effets instables pendant la migration.
 */
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <I18nProvider>
            <App />
        </I18nProvider>
    </StrictMode>
);
