import Document from "../../components/Document";
import Navbar from "../../components/Navbar";
import { page } from "../../helpers/mutations";
import { getConfig } from "../../services/config";
import { AddRelayForm, RelayList, settingsMutations } from "./components";
import { pageStyles } from "./styles";

const extraRelaysPage = page(({ req }) => {
  const config = getConfig();
  const extraRelays = config.extraRelays || [];

  return (
    <Document title="reKindle - Extra Relays">
      <>
        {pageStyles}
        <Navbar title="Extra Relays" back="/settings" />

        <div class="sections">
          <div style="margin-top: 15px; font-size: 14px; color: #666;">
            Additional relays for content discovery and publishing.
          </div>

          <RelayList relays={extraRelays} relayType="extra" />
          <AddRelayForm relayType="extra" />
        </div>
      </>
    </Document>
  );
}, settingsMutations);

export default {
  "/settings/extra": extraRelaysPage,
};
