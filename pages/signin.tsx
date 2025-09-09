import { NostrConnectAccount } from "applesauce-accounts/accounts";
import { NostrConnectSigner } from "applesauce-signers";
import Document from "../components/Document";
import { DEFAULT_SIGNER_RELAY, SIGNER_PERMISSIONS } from "../const";
import { mutations, page, type InferAnchors } from "../helpers/mutations";
import { getConfig, updateConfig } from "../services/config";
import { pool } from "../services/nostr";

let abortSigner: AbortController | null = null;
let newSigner: NostrConnectSigner | null = null;
let timeoutId: NodeJS.Timeout | null = null;

function cancelSigner() {
  if (!abortSigner) return;

  if (abortSigner) abortSigner;
  if (timeoutId) clearTimeout(timeoutId);
  abortSigner = null;
  newSigner = null;
  timeoutId = null;
}

function getNewSigner() {
  if (newSigner) {
    if (timeoutId) clearTimeout(timeoutId);

    // Restart timer
    setTimeout(cancelSigner, 5 * 60 * 1000);

    return newSigner;
  }

  // Create new abort controller for this signer attempt
  abortSigner = new AbortController();

  newSigner = new NostrConnectSigner({
    pool,
    relays: [DEFAULT_SIGNER_RELAY],
  });

  // Start waiting for the signer to connect
  // @ts-expect-error - signal is not typed
  newSigner.waitForSigner(abortSigner.signal);

  // Set up 5-minute timeout
  timeoutId = setTimeout(cancelSigner, 5 * 60 * 1000); // 5 minutes in milliseconds

  // Clean up timeout if abort is called before timeout
  // @ts-expect-error - signal is not typed
  abortSigner.signal.addEventListener("abort", () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  });

  return newSigner;
}

const signinMutations = mutations({
  connectQR: async (stream) => {
    try {
      const signer = getNewSigner();

      // Don't need to pass signal here because signer is already waiting
      await signer.waitForSigner();
      console.log("Signer connected via QR");

      const pubkey = await signer.getPublicKey();
      console.log("Found pubkey", { pubkey });

      // Create account and update config
      const account = new NostrConnectAccount(pubkey, signer);

      // Clear local state
      newSigner = null;
      abortSigner = null;

      // Update the config
      updateConfig({ account: account.toJSON() });

      // Navigate to home - using client-side navigation as per the rules
      stream.executeScript("window.location.href = '/'");

      return { success: true, pubkey };
    } catch (error) {
      console.error("QR signer connection error:", { error });
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      stream.patchSignals(
        JSON.stringify({
          error: `Failed to connect signer: ${errorMessage}`,
          connected: false,
        }),
      );

      throw error;
    }
  },

  connectBunker: async (stream, bunkerUri: string) => {
    try {
      if (!bunkerUri || !bunkerUri.trim())
        throw new Error("Bunker URI is required");

      stream.patchSignals(JSON.stringify({ connecting: true }));

      try {
        // Create signer from bunker URI
        const signer = await NostrConnectSigner.fromBunkerURI(bunkerUri.trim());

        // Test the connection by getting the public key
        const pubkey = await signer.getPublicKey();

        // Create account and update config
        const account = new NostrConnectAccount(pubkey, signer);

        // Update the config
        updateConfig({ account: account.toJSON() });

        // Navigate to home - using client-side navigation as per the rules
        stream.executeScript("window.location.href = '/'");

        return { success: true, pubkey };
      } catch (signerError) {
        console.error("Signer connection error:", signerError);
        const errorMessage =
          signerError instanceof Error ? signerError.message : "Unknown error";

        stream.patchSignals(
          JSON.stringify({
            error: `Failed to connect to signer: ${errorMessage}`,
            connecting: false,
          }),
        );

        throw signerError;
      }
    } catch (error) {
      console.error("Form processing error:", error);
      stream.patchSignals(
        JSON.stringify({
          error: "Invalid form data or processing error",
          connecting: false,
        }),
      );

      throw error;
    }
  },
});

function Layout({ title, children }: { title: string; children: JSX.Element }) {
  return (
    <>
      <style>{`
        .kindle-layout {
          min-height: 100vh;
          background-color: white;
          color: black;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          line-height: 1.4;
        }
        .kindle-container {
          max-width: 480px;
          margin: 0 auto;
          padding: 15px;
        }
        .kindle-header {
          text-align: center;
          margin-bottom: 20px;
          border-bottom: 2px solid black;
          padding-bottom: 10px;
        }
        .kindle-title {
          font-size: 20px;
          font-weight: bold;
          margin: 0;
          color: black;
        }
      `}</style>
      <div class="kindle-layout">
        <div class="kindle-container">
          <div class="kindle-header">
            <h1 class="kindle-title" safe>
              {title}
            </h1>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

function QRCodeSection({ signer }: { signer: NostrConnectSigner }) {
  const connectUrl = signer.getNostrConnectURI({
    name: "reKindle",
    permissions: SIGNER_PERMISSIONS,
  });
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(connectUrl)}`;

  return (
    <>
      <style>{`
        .kindle-qr-section {
          text-align: center;
          margin-bottom: 25px;
        }
        .kindle-qr-instruction {
          font-size: 16px;
          margin-bottom: 20px;
          color: black;
          font-weight: normal;
        }
        .kindle-qr-container {
          display: flex;
          justify-content: center;
          margin: 0 auto 20px;
        }
        .kindle-qr-box {
          border: 3px solid black;
          padding: 8px;
          background-color: white;
          display: inline-block;
        }
        .kindle-qr-image {
          width: 280px;
          height: 280px;
          display: block;
        }
        .kindle-uri-fallback {
          background-color: #f8f8f8;
          border: 1px solid #ccc;
          padding: 12px;
          margin-top: 15px;
          font-family: monospace;
          font-size: 11px;
          word-break: break-all;
          line-height: 1.2;
          color: #666;
        }
      `}</style>
      <div class="kindle-qr-section">
        <div class="kindle-qr-instruction">
          Scan this with your Nostr signer app
        </div>

        <div class="kindle-qr-container">
          <div class="kindle-qr-box">
            <img
              src={qrCodeUrl}
              alt="Nostr Connect QR Code"
              class="kindle-qr-image"
            />
          </div>
        </div>

        <div class="kindle-uri-fallback" safe>
          {connectUrl}
        </div>
      </div>
    </>
  );
}

function ManualSetupSection({
  mutations,
}: {
  mutations: InferAnchors<typeof signinMutations>;
}) {
  return (
    <>
      <style>{`
        .kindle-manual-section {
          margin-bottom: 20px;
          border: 1px solid #ccc;
          padding: 15px;
        }
        .kindle-section-title {
          font-size: 16px;
          font-weight: bold;
          margin-bottom: 12px;
          color: black;
          text-align: center;
        }
        .kindle-label {
          display: block;
          font-weight: bold;
          margin-bottom: 8px;
          color: black;
          font-size: 14px;
        }
        .kindle-textarea {
          width: 100%;
          height: 90px;
          border: 2px solid black;
          padding: 10px;
          font-family: monospace;
          font-size: 12px;
          background-color: white;
          color: black;
          resize: none;
          box-sizing: border-box;
        }
        .kindle-textarea:focus {
          outline: none;
          border-color: #666;
          background-color: #f9f9f9;
        }
        .kindle-help-text {
          font-size: 11px;
          color: #666;
          margin-top: 6px;
          line-height: 1.2;
        }
        .kindle-button-row {
          display: flex;
          gap: 10px;
          margin-top: 15px;
          justify-content: center;
        }
        .kindle-button {
          padding: 12px 20px;
          border: 2px solid black;
          background-color: white;
          color: black;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          min-width: 100px;
          text-align: center;
        }
        .kindle-button:hover {
          background-color: #f0f0f0;
        }
        .kindle-button:disabled {
          background-color: #e0e0e0;
          color: #888;
          border-color: #ccc;
          cursor: not-allowed;
        }
        .kindle-button-primary {
          background-color: black;
          color: white;
        }
        .kindle-button-primary:hover {
          background-color: #333;
        }
        .kindle-button-primary:disabled {
          background-color: #666;
          color: #ccc;
        }
        .kindle-loading {
          display: none;
        }
        .kindle-loading.show {
          display: inline;
        }
      `}</style>
      <div class="kindle-manual-section">
        <div class="kindle-section-title">Manual Connection</div>

        <div>
          <label class="kindle-label">Bunker URI</label>
          <textarea
            class="kindle-textarea"
            placeholder="bunker://pubkey@relay.example.com?secret=..."
            data-bind="bunkerUri"
          ></textarea>
          <p class="kindle-help-text">
            Paste your bunker:// URI from your Nostr Connect compatible app
          </p>
        </div>

        <div class="kindle-button-row">
          <button
            class="kindle-button"
            data-on-click="window.location.href='/'"
          >
            Cancel
          </button>
          <button
            class="kindle-button kindle-button-primary"
            data-on-click={mutations.connectBunker("$bunkerUri")}
            data-indicator-connecting
            data-attr-disabled="$connecting"
          >
            <span class="kindle-loading" data-show="$connecting">
              ⟳{" "}
            </span>
            Connect
          </button>
        </div>
      </div>
    </>
  );
}

function StatusMessages() {
  return (
    <>
      <style>{`
        .kindle-error-box {
          border: 3px solid #666;
          background-color: #f0f0f0;
          padding: 15px;
          margin-bottom: 20px;
          display: none;
        }
        .kindle-error-box[data-show="true"] {
          display: block !important;
        }
        .kindle-error-title {
          font-weight: bold;
          color: black;
          margin-bottom: 5px;
        }
        .kindle-error-text {
          color: #333;
          font-size: 14px;
        }
        .kindle-loading[data-show="false"], .kindle-loading:not([data-show="true"]) {
          display: none !important;
        }
        .kindle-loading[data-show="true"] {
          display: inline !important;
        }
      `}</style>
      <div class="kindle-error-box" data-signals-error data-show="$error">
        <div class="kindle-error-title">Error:</div>
        <div class="kindle-error-text" data-text="$error"></div>
      </div>
    </>
  );
}

function SetupPage({
  mutations,
}: {
  mutations: InferAnchors<typeof signinMutations>;
}) {
  let signer = getNewSigner();

  return (
    <>
      <StatusMessages />
      <QRCodeSection signer={signer} />
      <ManualSetupSection mutations={mutations} />

      {/* Auto-connect on load */}
      <div data-on-load={mutations.connectQR()} style="display: none;"></div>
    </>
  );
}

const signin = page(({ req, mutations }) => {
  const config = getConfig();
  const hasAccount = !!config.account;

  // If user is already signed in, redirect to home
  if (hasAccount) {
    // Using client-side redirect as per the rules
    return (
      <Document title="Redirecting...">
        <script>window.location.href = '/';</script>
      </Document>
    );
  }

  return (
    <Document title="reKindle - Sign In">
      <Layout title="Nostr Connect">
        <div id="content">
          <SetupPage mutations={mutations} />
        </div>
      </Layout>
    </Document>
  );
}, signinMutations);

export default {
  "/signin": signin,
};
