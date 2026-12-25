import { describe, expect, it } from "vitest";
import { shouldShowInstallHint } from "./install-hint";
import { canRegisterServiceWorker } from "./pwa";

const IPHONE_SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const base = { maxTouchPoints: 5, standalone: false, dismissed: false };

describe("install hint", () => {
  it("shows for iOS Safari users who have not installed Gesher", () => {
    expect(shouldShowInstallHint({ ...base, userAgent: IPHONE_SAFARI })).toBe(true);
  });
  it("stays hidden once installed or dismissed", () => {
    expect(shouldShowInstallHint({ ...base, userAgent: IPHONE_SAFARI, standalone: true })).toBe(false);
    expect(shouldShowInstallHint({ ...base, userAgent: IPHONE_SAFARI, dismissed: true })).toBe(false);
  });
  it("stays hidden outside iOS Safari", () => {
    expect(shouldShowInstallHint({ ...base, userAgent: IPHONE_CHROME })).toBe(false);
    expect(shouldShowInstallHint({ ...base, userAgent: ANDROID })).toBe(false);
  });
});

describe("offline worker registration", () => {
  const live = { prod: true, framed: false, hostname: "hebrew-espanol-word-bridge.lovable.app", search: "" };
  it("registers on the published site", () => {
    expect(canRegisterServiceWorker(live)).toBe(true);
  });
  it("never registers in previews, development, iframes or with ?sw=off", () => {
    expect(canRegisterServiceWorker({ ...live, hostname: "id-preview--d764f6f4-16cb-438f-9362-79cc9bec0b69.lovable.app" })).toBe(false);
    expect(canRegisterServiceWorker({ ...live, hostname: "preview-ab12--gesher.lovable.app" })).toBe(false);
    expect(canRegisterServiceWorker({ ...live, hostname: "abc.lovableproject.com" })).toBe(false);
    expect(canRegisterServiceWorker({ ...live, prod: false })).toBe(false);
    expect(canRegisterServiceWorker({ ...live, framed: true })).toBe(false);
    expect(canRegisterServiceWorker({ ...live, search: "?sw=off" })).toBe(false);
  });
});
