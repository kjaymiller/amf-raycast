import { LaunchProps, Toast, showHUD, showToast } from "@raycast/api";
import { getPreferenceValues } from "@raycast/api";
import { createBookmark, parseTags, Preferences } from "./api";
import { getActiveTab } from "./browser";

export default async function SaveActiveTab(props: LaunchProps<{ arguments: Arguments.SaveActiveTab }>) {
  const prefs = getPreferenceValues<Preferences>();

  let tags: string[];
  try {
    tags = Array.from(new Set([...parseTags(prefs.defaultTags), ...parseTags(props.arguments.tags)]));
  } catch (error) {
    await showHUD(`✗ ${error instanceof Error ? error.message : "Invalid tags"}`);
    return;
  }

  const tab = await getActiveTab();
  if (!tab) {
    await showHUD("✗ No active browser tab to save");
    return;
  }

  // Animated toast while the request is in flight; final result is a HUD so it
  // stays visible after Raycast closes the window for this no-view command.
  await showToast({ style: Toast.Style.Animated, title: "Saving bookmark…" });
  try {
    const bookmark = await createBookmark({
      url: tab.url,
      title: tab.title,
      source: "raycast",
      tags,
    });
    await showHUD(`✓ Saved to All My Favs — ${bookmark.title || bookmark.domain || bookmark.url}`);
  } catch (error) {
    await showHUD(`✗ Failed to save — ${error instanceof Error ? error.message : String(error)}`);
  }
}
