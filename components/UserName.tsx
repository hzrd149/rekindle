import { firstValueFrom } from "applesauce-core";
import { eventStore } from "../services/nostr";
import { getDisplayName } from "applesauce-core/helpers";
import { nip19 } from "nostr-tools";

export async function UserName({ pubkey }: { pubkey: string }) {
  const profile = await firstValueFrom(eventStore.profile(pubkey));

  const npub = nip19.npubEncode(pubkey);
  return (
    <span safe>
      {getDisplayName(profile, npub.slice(0, 9) + ":" + npub.slice(-4))}
    </span>
  );
}
