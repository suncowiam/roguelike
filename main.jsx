import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Architecture from "./architecture.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Architecture />
  </StrictMode>
);
