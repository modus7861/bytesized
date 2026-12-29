/**
 * What counts as a native change. The fingerprint is the runtime version, so an update only reaches apps with the same native side.
 * Settings read by JavaScript and script names are left out: changing them can go out as an update, with no new app to install.
 * @type {import("@expo/fingerprint").Config}
 */
module.exports = { sourceSkips: ["ExpoConfigExtraSection", "PackageJsonScriptsAll", "GitIgnore", "EasJson"] };
