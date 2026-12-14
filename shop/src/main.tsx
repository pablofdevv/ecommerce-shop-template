import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import "./index.css";
import App from "./App.tsx";

// Demo mode (GitHub Pages preview): answer the API in the browser, see src/demo/demoApi.ts
if (import.meta.env.VITE_DEMO === "true") {
  const { installDemoApi } = await import("./demo/demoApi");
  installDemoApi(import.meta.env.VITE_API_URL);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
