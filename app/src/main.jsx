import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

/**
 * Point d'entree React.
 * StrictMode aide a reperer les effets instables pendant la migration.
 */
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <App />
    </StrictMode>
);
