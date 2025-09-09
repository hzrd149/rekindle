import BottomNav from "../components/BottomNav";
import Button from "../components/Button";
import Document from "../components/Document";
import { css } from "../helpers/css";
import { createMutations, page } from "../helpers/mutations";
import { getConfig, updateConfig } from "../services/config";

const settingsMutations = createMutations({
  addRelay: async (stream, { relayUrl }) => {
    try {
      const config = getConfig();
      const currentRelays = config.lookupRelays || [];

      // Validate relay URL format
      if (!relayUrl.trim()) throw new Error("Relay URL cannot be empty");

      if (!relayUrl.startsWith("wss://") && !relayUrl.startsWith("ws://"))
        throw new Error("Relay URL must start with wss:// or ws://");

      // Check for duplicates
      if (currentRelays.includes(relayUrl.trim())) {
        throw new Error("Relay already exists");
      }

      // Add the new relay
      const updatedRelays = [...currentRelays, relayUrl.trim()];
      updateConfig({ lookupRelays: updatedRelays });

      // Re-render the relay list component
      stream.patchElements(await RelayList({ relays: updatedRelays }));

      // Clear the input field by re-rendering the form
      stream.patchElements(await AddRelayForm());

      stream.patchSignals(JSON.stringify({ relayUrl: "" }));
    } catch (error) {
      console.error("Add relay error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      // Show error by re-rendering the form with error
      stream.patchElements(await AddRelayForm({ error: errorMessage }));
    }
  },

  removeRelay: async (stream, signals, relayUrl: string) => {
    try {
      const config = getConfig();
      const currentRelays = config.lookupRelays || [];

      // Remove the relay
      const updatedRelays = currentRelays.filter((relay) => relay !== relayUrl);
      updateConfig({ lookupRelays: updatedRelays });

      // Re-render the relay list component
      stream.patchElements(await RelayList({ relays: updatedRelays }));
    } catch (error) {
      console.error("Remove relay error:", error);
      throw error;
    }
  },
});

const pageStyles = css`
  .header {
    text-align: center;
    margin-bottom: 30px;
    border-bottom: 2px solid black;
    padding-bottom: 15px;
    padding-top: 15px;
  }
  .title {
    font-size: 20px;
    font-weight: bold;
    margin: 0;
    color: black;
  }
  .sections {
    max-width: 600px;
    margin: 0 auto;
    margin-bottom: 40px;
    padding: 0 20px;
  }
  .section-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
    color: black;
    border-bottom: 1px solid #ccc;
    padding-bottom: 8px;
  }
  .nav-button {
    padding: 10px 16px;
    border: 2px solid black;
    background-color: white;
    color: black;
    font-size: 14px;
    font-weight: bold;
    cursor: pointer;
    text-decoration: none;
    display: inline-block;
    text-align: center;
  }
  .nav-button:hover {
    background-color: #f0f0f0;
  }
`;

const relayStyles = css`
  .relay-list {
    background-color: white;
  }
  .relay-item {
    display: flex;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #ddd;
    justify-content: space-between;
  }
  .relay-item:last-child {
    border-bottom: none;
  }
  .relay-url {
    font-family: monospace;
    font-size: 12px;
    color: black;
    word-break: break-all;
    margin-right: 15px;
    flex: 1;
  }
  .remove-button {
    padding: 6px 12px;
    border: 1px solid #666;
    background-color: #f0f0f0;
    color: black;
    font-size: 12px;
    cursor: pointer;
    min-width: auto;
    white-space: nowrap;
  }
  .remove-button:hover {
    background-color: #e0e0e0;
  }
  .empty-state {
    padding: 20px 0;
    text-align: center;
    color: #666;
    font-style: italic;
  }
`;

const formStyles = css`
  .form-row {
    display: flex;
    margin-bottom: 15px;
  }
  .input {
    flex: 1;
    padding: 8px 10px;
    border: 2px solid #666;
    font-family: monospace;
    font-size: 12px;
    margin-right: 10px;
  }
  .input:focus {
    outline: none;
    border-color: black;
  }
  .error {
    color: #666;
    font-size: 12px;
    margin-top: 10px;
    padding: 10px;
    background-color: #f0f0f0;
    border-left: 3px solid #999;
  }
  .help {
    font-size: 11px;
    color: #666;
    margin-top: 8px;
    line-height: 1.3;
  }
`;

function RelayList({ relays }: { relays: string[] }) {
  return (
    <>
      {relayStyles}
      <div id="relay-list" class="relay-list">
        {relays.length === 0 ? (
          <div class="empty-state">No lookup relays configured</div>
        ) : (
          relays.map((relay) => (
            <div class="relay-item">
              <div class="relay-url" safe>
                {relay}
              </div>
              <Button
                className="remove-button"
                onClick={settingsMutations.anchors.removeRelay(relay)}
              >
                Remove
              </Button>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function AddRelayForm({ error }: { error?: string } = {}) {
  return (
    <>
      {formStyles}
      <div id="add-relay-form" class="add-form">
        <div class="form-row">
          <input
            type="text"
            class="input"
            placeholder="wss://relay.example.com"
            id="relay-input"
            data-bind="relayUrl"
          />
          <Button
            onClick={`${settingsMutations.anchors.addRelay()}`}
            variant="primary"
          >
            Add Relay
          </Button>
        </div>
        {error ? (
          <div class="error">
            Error: <span safe>{error}</span>
          </div>
        ) : null}
        <div class="help">
          Enter a WebSocket relay URL starting with wss:// or ws://
        </div>
      </div>
    </>
  );
}

const settings = page(({ req }) => {
  const config = getConfig();
  const lookupRelays = config.lookupRelays || [];

  return (
    <Document title="reKindle - Settings">
      <>
        {pageStyles}
        <div class="header">
          <h1 class="title">Settings</h1>
        </div>

        <div class="sections">
          <div class="section">
            <h2 class="section-title">Lookup Relays</h2>
            <RelayList relays={lookupRelays} />
          </div>

          <div class="section">
            <h2 class="section-title">Add New Relay</h2>
            <AddRelayForm />
          </div>
        </div>

        <BottomNav>
          <>
            <div></div> {/* Spacer for centering */}
            <a href="/" class="nav-button">
              Back to Home
            </a>
          </>
        </BottomNav>
      </>
    </Document>
  );
}, settingsMutations);

export default {
  "/settings": settings,
};
