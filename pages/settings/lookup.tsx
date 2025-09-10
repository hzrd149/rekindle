import Document from "../../components/Document";
import Navbar from "../../components/Navbar";
import { page } from "../../helpers/mutations";
import { getConfig } from "../../services/config";
import { AddRelayForm, RelayList, settingsMutations } from "./components";
import { pageStyles } from "./styles";

const lookupRelaysPage = page(({ req }) => {
  const config = getConfig();
  const lookupRelays = config.lookupRelays || [];

  return (
    <Document title="reKindle - Lookup Relays">
      <>
        {pageStyles}
        <Navbar title="Lookup Relays" back="/settings" />

        <div class="sections">
          <div style="margin-top: 15px; font-size: 14px; color: #666;">
            These relays are used for finding user profiles and mailboxes.
          </div>

          <RelayList relays={lookupRelays} relayType="lookup" />
          <AddRelayForm relayType="lookup" />
        </div>
      </>
    </Document>
  );
}, settingsMutations);

export default {
  "/settings/lookup": lookupRelaysPage,
};
