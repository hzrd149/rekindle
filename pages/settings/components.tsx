import Button from "../../components/Button";
import { relayStyles, formStyles } from "./styles";
import { createMutations } from "../../helpers/mutations";
import { getConfig, updateConfig } from "../../services/config";

// Forward declaration for mutations
let settingsMutations: any;

export function RelayList({
  relays,
  relayType,
}: {
  relays: string[];
  relayType: string;
}) {
  const emptyMessage =
    relayType === "lookup"
      ? "No lookup relays configured"
      : "No extra relays configured";

  return (
    <>
      {relayStyles}
      <div id={`${relayType}-relay-list`} class="relay-list">
        {relays.length === 0 ? (
          <div class="empty-state">{emptyMessage}</div>
        ) : (
          relays.map((relay) => (
            <div class="relay-item">
              <div class="relay-url" safe>
                {relay}
              </div>
              <Button
                className="remove-button"
                onClick={settingsMutations.anchors.removeRelay(
                  relay,
                  relayType,
                )}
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

export function AddRelayForm({
  error,
  relayType,
}: {
  error?: string;
  relayType: string;
}) {
  return (
    <>
      {formStyles}
      <div id={`add-${relayType}-relay-form`} class="add-form">
        <div class="form-row">
          <input
            type="text"
            class="input"
            placeholder="wss://relay.example.com"
            id={`${relayType}-relay-input`}
            data-bind="relayUrl"
          />
          <Button
            onClick={settingsMutations.anchors.addRelay(relayType)}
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

// Create mutations after components are defined
settingsMutations = createMutations({
  addRelay: async (stream, signals, relayType: string) => {
    const { relayUrl } = signals;
    try {
      const config = getConfig();
      const currentRelays =
        relayType === "lookup"
          ? config.lookupRelays || []
          : config.extraRelays || [];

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
      const updateKey = relayType === "lookup" ? "lookupRelays" : "extraRelays";
      updateConfig({ [updateKey]: updatedRelays });

      // Re-render the relay list component
      stream.patchElements(
        await (<RelayList relays={updatedRelays} relayType={relayType} />),
      );

      // Clear the input field
      stream.patchSignals(JSON.stringify({ relayUrl: "" }));
    } catch (error) {
      console.error("Add relay error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      // Show error by re-rendering the form with error
      stream.patchElements(
        await (<AddRelayForm error={errorMessage} relayType={relayType} />),
      );
    }
  },

  removeRelay: async (stream, signals, relayUrl: string, relayType: string) => {
    try {
      const config = getConfig();
      const currentRelays =
        relayType === "lookup"
          ? config.lookupRelays || []
          : config.extraRelays || [];

      // Remove the relay
      const updatedRelays = currentRelays.filter((relay) => relay !== relayUrl);
      const updateKey = relayType === "lookup" ? "lookupRelays" : "extraRelays";
      updateConfig({ [updateKey]: updatedRelays });

      // Re-render the relay list component
      stream.patchElements(
        await (<RelayList relays={updatedRelays} relayType={relayType} />),
      );
    } catch (error) {
      console.error("Remove relay error:", error);
      throw error;
    }
  },
});

export { settingsMutations };
