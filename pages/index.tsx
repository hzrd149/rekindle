import Document from "../components/Document";
import { mutations, page, type InferAnchors } from "../helpers/mutations";
import { getConfig, updateConfig } from "../services/config";

const homeMutations = mutations({
  welcome: async (stream) => {
    stream.patchElements(
      await (
        <span id="welcome" class="kindle-welcome-title">
          Hello world!
        </span>
      ),
    );
  },
  signOut: async (stream) => {
    try {
      // Clear the account from config
      updateConfig({ account: undefined });
    } catch (error) {
      console.error("Sign out error:", error);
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
          position: relative;
          padding-bottom: 80px; /* Space for floating navbar */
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

function WelcomeContent({
  mutations,
}: {
  mutations: InferAnchors<typeof homeMutations>;
}) {
  return (
    <>
      <style>{`
        .kindle-welcome {
          text-align: center;
          padding: 40px 20px;
          margin: 20px 0;
        }
        .kindle-welcome-title {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 20px;
          color: black;
        }
        .kindle-welcome-text {
          font-size: 16px;
          line-height: 1.6;
          color: #333;
          margin-bottom: 15px;
        }
        .kindle-welcome-subtitle {
          font-size: 14px;
          color: #666;
          font-style: italic;
        }
      `}</style>
      <div class="kindle-welcome">
        <div
          id="welcome"
          class="kindle-welcome-title"
          data-on-click={mutations.welcome()}
        >
          Welcome to reKindle
        </div>
        <div class="kindle-welcome-text">
          Your Nostr-powered reading companion
        </div>
        <div class="kindle-welcome-text">
          Discover and enjoy books in a decentralized way
        </div>
        <div class="kindle-welcome-subtitle">
          Built for readers, powered by Nostr
        </div>
      </div>
    </>
  );
}

function FloatingNavbar({
  hasAccount,
  pubkey,
  mutations,
}: {
  hasAccount: boolean;
  pubkey?: string;
  mutations: InferAnchors<typeof homeMutations>;
}) {
  return (
    <>
      <style>{`
        .kindle-navbar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background-color: white;
          border-top: 3px solid black;
          padding: 15px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 15px;
          z-index: 100;
        }
        .kindle-navbar-content {
          max-width: 480px;
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .kindle-nav-button {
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
        .kindle-nav-button:hover {
          background-color: #f0f0f0;
        }
        .kindle-nav-button-primary {
          background-color: black;
          color: white;
        }
        .kindle-nav-button-primary:hover {
          background-color: #333;
        }
        .kindle-user-info {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 12px;
          color: #666;
        }
        .kindle-pubkey {
          font-family: monospace;
          background-color: #f8f8f8;
          padding: 4px 8px;
          border: 1px solid #ddd;
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .kindle-nav-signout {
          padding: 8px 12px;
          border: 1px solid #ccc;
          background-color: #f8f8f8;
          color: #666;
          font-size: 12px;
          cursor: pointer;
        }
        .kindle-nav-signout:hover {
          background-color: #e8e8e8;
          border-color: #999;
        }
      `}</style>
      <nav class="kindle-navbar">
        <div class="kindle-navbar-content">
          {hasAccount ? (
            <>
              <div class="kindle-user-info">
                <span>Signed in as:</span>
                <div class="kindle-pubkey" title={pubkey}>
                  {pubkey
                    ? `${pubkey.slice(0, 8)}...${pubkey.slice(-4)}`
                    : "Unknown"}
                </div>
              </div>
              <button
                class="kindle-nav-signout"
                data-on-click={mutations.signOut()}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <div></div> {/* Spacer for centering */}
              <a
                href="/signin"
                class="kindle-nav-button kindle-nav-button-primary"
              >
                Sign In
              </a>
            </>
          )}
        </div>
      </nav>
    </>
  );
}

const home = page(({ req, mutations }) => {
  const config = getConfig();
  const hasAccount = !!config.account;
  const pubkey = config.account?.pubkey;

  return (
    <Document title="reKindle - Home">
      <Layout title="reKindle">
        <div id="content">
          <WelcomeContent mutations={mutations} />
          <FloatingNavbar
            hasAccount={hasAccount}
            pubkey={pubkey}
            mutations={mutations}
          />
        </div>
      </Layout>
    </Document>
  );
}, homeMutations);

export default {
  "/": home,
};
