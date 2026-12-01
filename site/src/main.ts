import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/chips/chip-set.js";
import "@material/web/chips/filter-chip.js";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/icon-button.js";

import "./styles/main.css";
import { initTheme } from "./theme";
import { initGallery } from "./gallery";

initTheme();
initGallery().catch((err) => {
  console.error(err);
  const empty = document.getElementById("empty");
  if (empty) {
    empty.textContent = "Failed to load wallpapers.json";
    empty.hidden = false;
  }
});
