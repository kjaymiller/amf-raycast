/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Instance URL - Base URL of your all-my-favs instance. */
  "baseUrl": string,
  /** API Key - API key sent as a Bearer token. Manage it in your all-my-favs config. */
  "apiKey": string,
  /** Default Tags - Comma- or space-separated tags applied to every new bookmark (e.g. inbox tech:python). */
  "defaultTags": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `add-bookmark` command */
  export type AddBookmark = ExtensionPreferences & {}
  /** Preferences accessible in the `save-active-tab` command */
  export type SaveActiveTab = ExtensionPreferences & {}
  /** Preferences accessible in the `save-clipboard` command */
  export type SaveClipboard = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `add-bookmark` command */
  export type AddBookmark = {}
  /** Arguments passed to the `save-active-tab` command */
  export type SaveActiveTab = {
  /** tags (e.g. tech:python reading) */
  "tags": string
}
  /** Arguments passed to the `save-clipboard` command */
  export type SaveClipboard = {
  /** tags (e.g. tech:python reading) */
  "tags": string
}
}

