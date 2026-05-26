import packageJson from "../../package.json";

/** SemVer from package.json — single source of truth for UI and ops. */
export const APP_VERSION = packageJson.version;
