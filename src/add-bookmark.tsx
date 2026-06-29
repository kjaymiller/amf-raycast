import { Action, ActionPanel, Clipboard, Form, Icon, Toast, showHUD, showToast } from "@raycast/api";
import { getPreferenceValues } from "@raycast/api";
import { useEffect, useState } from "react";
import { createBookmark, listTags, parseTags, Preferences, TagCount } from "./api";
import { getActiveTab } from "./browser";

interface FormValues {
  url: string;
  title: string;
  knownTags: string[];
  newTags: string;
  source: string;
  description: string;
  notes: string;
}

function looksLikeUrl(text: string): boolean {
  try {
    const u = new URL(text.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export default function AddBookmark() {
  const prefs = getPreferenceValues<Preferences>();
  const [urlError, setUrlError] = useState<string | undefined>();
  const [tagsError, setTagsError] = useState<string | undefined>();
  const [defaultUrl, setDefaultUrl] = useState("");
  const [defaultTitle, setDefaultTitle] = useState("");
  const [knownTags, setKnownTags] = useState<TagCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [tab, clip, tags] = await Promise.allSettled([getActiveTab(), Clipboard.readText(), listTags()]);

      // Prefer the active browser tab; fall back to a URL on the clipboard.
      if (tab.status === "fulfilled" && tab.value) {
        setDefaultUrl(tab.value.url);
        if (tab.value.title) setDefaultTitle(tab.value.title);
      } else if (clip.status === "fulfilled" && clip.value && looksLikeUrl(clip.value)) {
        setDefaultUrl(clip.value.trim());
      }

      if (tags.status === "fulfilled") {
        setKnownTags(tags.value);
      }
      setIsLoading(false);
    })();
  }, []);

  async function handleSubmit(values: FormValues) {
    const url = values.url.trim();
    if (!url) {
      setUrlError("URL is required");
      return;
    }
    if (!looksLikeUrl(url)) {
      setUrlError("Must be a valid http(s) URL");
      return;
    }

    let tags: string[];
    try {
      tags = Array.from(new Set([...parseTags(prefs.defaultTags), ...values.knownTags, ...parseTags(values.newTags)]));
    } catch (error) {
      setTagsError(error instanceof Error ? error.message : "Invalid tags");
      return;
    }

    const toast = await showToast({ style: Toast.Style.Animated, title: "Saving bookmark…" });
    try {
      const bookmark = await createBookmark({
        url,
        title: values.title.trim() || undefined,
        description: values.description.trim() || undefined,
        notes: values.notes.trim() || undefined,
        source: values.source.trim() || "raycast",
        tags,
      });
      // HUD survives the window closing, so the user always sees confirmation.
      await showHUD(`✓ Saved to All My Favs — ${bookmark.title || bookmark.domain || bookmark.url}`);
    } catch (error) {
      toast.style = Toast.Style.Failure;
      toast.title = "Failed to save";
      toast.message = error instanceof Error ? error.message : String(error);
    }
  }

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm icon={Icon.SaveDocument} title="Save Bookmark" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="url"
        title="URL"
        placeholder="https://example.com"
        defaultValue={defaultUrl}
        error={urlError}
        onChange={() => urlError && setUrlError(undefined)}
        onBlur={(event) => {
          const v = event.target.value?.trim();
          if (v && !looksLikeUrl(v)) setUrlError("Must be a valid http(s) URL");
        }}
      />
      <Form.TextField
        id="title"
        title="Title"
        placeholder="Optional — derived if left blank"
        defaultValue={defaultTitle}
      />
      <Form.TagPicker id="knownTags" title="Tags" placeholder="Pick existing tags">
        {knownTags.map((tag) => (
          <Form.TagPicker.Item key={tag.name} value={tag.name} title={`${tag.name} (${tag.count})`} />
        ))}
      </Form.TagPicker>
      <Form.TextField
        id="newTags"
        title="New Tags"
        placeholder="tag:subtag, another (comma or space separated)"
        error={tagsError}
        onChange={() => tagsError && setTagsError(undefined)}
      />
      <Form.TextArea id="description" title="Description" placeholder="Optional" />
      <Form.TextArea id="notes" title="Notes" placeholder="Optional" />
      <Form.TextField id="source" title="Source" defaultValue="raycast" />
    </Form>
  );
}
