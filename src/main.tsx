import React from "react";
import ReactDOM from "react-dom/client";
import "@arcgis/core/assets/esri/themes/light/main.css";
import { setAssetPath } from "@esri/calcite-components/dist/components";
import "@esri/calcite-components/dist/components/calcite-button";
import "@esri/calcite-components/dist/components/calcite-input";
import "@esri/calcite-components/dist/components/calcite-segmented-control";
import "@esri/calcite-components/dist/components/calcite-segmented-control-item";
import "./styles.css";
import { App } from "./App";
import { store } from "./store";
import { loadHunt } from "./hunt/persist";

setAssetPath("https://js.arcgis.com/calcite-components/5.0.2/assets");

store.set((s) => ({ ...s, hunt: loadHunt() }));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
