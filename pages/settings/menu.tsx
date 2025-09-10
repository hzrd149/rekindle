import Document from "../../components/Document";
import Navbar from "../../components/Navbar";
import { NetworkIcon } from "../../components/icons";
import { page } from "../../helpers/mutations";
import { pageStyles, navMenuStyles } from "./styles";

const settingsMenu = page(({ req }) => {
  return (
    <Document title="reKindle - Settings">
      <>
        {pageStyles}
        {navMenuStyles}
        <Navbar title="Settings" back="/" />

        <div id="settings-content" class="sections">
          <ul class="nav-list">
            <li class="nav-item">
              <a href="/settings/lookup" class="nav-link">
                <div class="nav-icon">
                  <NetworkIcon />
                </div>
                <div class="nav-content">
                  <span>Lookup Relays</span>
                  <div class="nav-description">
                    Relays used for finding profiles and mailboxes
                  </div>
                </div>
              </a>
            </li>
            <li class="nav-item">
              <a href="/settings/extra" class="nav-link">
                <div class="nav-icon">
                  <NetworkIcon />
                </div>
                <div class="nav-content">
                  <span>Extra Relays</span>
                  <div class="nav-description">
                    Additional relays for content discovery
                  </div>
                </div>
              </a>
            </li>
          </ul>
        </div>
      </>
    </Document>
  );
});

export default {
  "/settings": settingsMenu,
};
