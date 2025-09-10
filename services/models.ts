import { defined, logger } from "applesauce-core";
import { mergeRelaySets } from "applesauce-core/helpers";
import { BehaviorSubject, combineLatest, switchMap, tap } from "rxjs";

import { NostrConnectAccount } from "applesauce-accounts/accounts";
import { shareAndHold } from "../helpers/operators";
import { configValue } from "./config";
import { eventStore } from "./nostr";
import { LOCAL_RELAY } from "../env";

const log = logger.extend("models");

/** An observable of the users signer */
export const account$ = new BehaviorSubject<NostrConnectAccount<any> | null>(
  null,
);

// Update the account when the signer changes
configValue("account")
  .pipe()
  .subscribe((signer) => {
    if (!signer) return;
    if (signer.id === account$.value?.id) return;

    log("Restoring signer", { pubkey: signer.pubkey });

    // Only support nostr-connect
    switch (signer.type) {
      case "nostr-connect":
        account$.next(NostrConnectAccount.fromJSON(signer));
        break;
      default:
        log("Unsupported signer type", { type: signer.type });
    }
  });

/** The users inbox and outbox relays */
export const mailboxes$ = combineLatest([
  account$.pipe(defined()),
  configValue("lookupRelays"),
]).pipe(
  defined(),
  switchMap(([account, lookupRelays]) => {
    const relays = mergeRelaySets(lookupRelays, LOCAL_RELAY);
    log("Getting mailboxes", { account, relays });
    return eventStore.mailboxes({ pubkey: account.pubkey, relays });
  }),
  tap((mailboxes) =>
    log(
      `Found ${mailboxes?.inboxes.length} inboxes and ${mailboxes?.outboxes.length} outboxes`,
    ),
  ),
  shareAndHold(),
);

/** An observable that returns the users contacts */
export const contacts$ = combineLatest([
  account$.pipe(defined()),
  mailboxes$,
  configValue("lookupRelays"),
]).pipe(
  switchMap(([account, mailboxes, lookupRelays]) => {
    const relays = mergeRelaySets(
      mailboxes?.outboxes,
      lookupRelays,
      LOCAL_RELAY,
    );
    log("Getting contacts", { account, mailboxes, relays });
    return eventStore.contacts({
      pubkey: account.pubkey,
      relays,
    });
  }),
  tap((contacts) => log(`Found ${contacts.length} contacts`)),
  shareAndHold(),
);
