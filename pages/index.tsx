import Document from "../components/Document";
import { ArticlesIcon, SettingsIcon, UserIcon } from "../components/icons";
import { NavItem, NavMenu } from "../components/NavMenu";
import { createMutations, page } from "../helpers/mutations";
import { getConfig, updateConfig } from "../services/config";

const homeMutations = createMutations({
  signOut: async (stream) => {
    try {
      // Clear the account from config
      updateConfig({ account: undefined });
      // Navigate to home to refresh the page
      stream.executeScript("window.location.href = '/'");
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    }
  },
});

function NavigationMenu() {
  const config = getConfig();
  const hasAccount = !!config.account;

  return (
    <NavMenu
      id="home-nav-menu"
      showSignOut={hasAccount}
      onSignOut={() => homeMutations.anchors.signOut()}
    >
      <>
        {!hasAccount ? (
          <NavItem
            href="/signin"
            icon={<UserIcon />}
            title="Sign In"
            description="sign in to start"
          />
        ) : (
          <NavItem
            href="/articles"
            icon={<ArticlesIcon />}
            title="Articles"
            description="read nostr articles from contacts"
          />
        )}
        <NavItem
          href="/settings"
          icon={<SettingsIcon />}
          title="Settings"
          description="configure lookup relays"
        />
      </>
    </NavMenu>
  );
}

const home = page(({ req, mutations }) => {
  const config = getConfig();
  const hasAccount = !!config.account;

  return (
    <Document title="reKindle - Home">
      <NavigationMenu />
    </Document>
  );
}, homeMutations);

export default {
  "/": home,
};
