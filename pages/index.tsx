import Document from "../components/Document";
import { ArticlesIcon, UserIcon } from "../components/icons";
import { NavMenu, NavItem } from "../components/NavMenu";
import { mutations, page, type InferAnchors } from "../helpers/mutations";
import { getConfig, updateConfig } from "../services/config";

const homeMutations = mutations({
  signOut: async (stream) => {
    try {
      // Clear the account from config
      updateConfig({ account: undefined });
      // Navigate to home to refresh the nav menu
      stream.executeScript("window.location.href = '/'");
    } catch (error) {
      console.error("Sign out error:", error);
      throw error;
    }
  },
});

function NavigationMenu({
  mutations,
  hasAccount,
}: {
  mutations: InferAnchors<typeof homeMutations>;
  hasAccount: boolean;
}) {
  return (
    <NavMenu showSignOut={hasAccount} onSignOut={() => mutations.signOut()}>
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
    </NavMenu>
  );
}

const home = page(({ req, mutations }) => {
  const config = getConfig();
  const hasAccount = !!config.account;

  return (
    <Document title="reKindle - Home">
      <NavigationMenu mutations={mutations} hasAccount={hasAccount} />
    </Document>
  );
}, homeMutations);

export default {
  "/": home,
};
