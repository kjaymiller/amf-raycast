import { Clipboard, LaunchProps, Toast, showHUD, showToast } from "@raycast/api";
import { getPreferenceValues } from "@raycast/api";
import { createBookmark, parseTags, Preferences } from "./api";

function looksLikeUrl(text: string): boolean {
  try {
    const u = new URL(text.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export default async function SaveClipboard(props: LaunchProps<{ arguments: Arguments.SaveClipboard }>) {
  const prefs = getPreferenceValues<Preferences>();

  let tags: string[];
  try {
    tags = Array.from(new Set([...parseTags(prefs.defaultTags), ...parseTags(props.arguments.tags)]));
  } catch (error) {
    await showHUD(`✗ ${error instanceof Error ? error.message : "Invalid tags"}`);
    return;
  }

  const clip = (await Clipboard.readText())?.trim();
  if (!clip || !looksLikeUrl(clip)) {
    await showHUD("✗ No http(s) URL on the clipboard");
    return;
  }

  // Animated toast while the request is in flight; final result is a HUD so it
  // stays visible after Raycast closes the window for this no-view command.
  await showToast({ style: Toast.Style.Animated, title: "Saving bookmark…" });
  try {
    const bookmark = await createBookmark({
      url: clip,
      source: "raycast",
      tags,
    });
    await showHUD(`✓ Saved to All My Favs — ${bookmark.title || bookmark.domain || bookmark.url}`);
  } catch (error) {
    await showHUD(`✗ Failed to save — ${error instanceof Error ? error.message : String(error)}`);
  }
}
