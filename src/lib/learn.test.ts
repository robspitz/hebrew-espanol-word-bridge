import { describe, it, expect } from "vitest";
import { checkSpanish } from "./learn";
import { stripNiqqud } from "./content";

describe("Spanish answer check", () => {
  it("accepts any listed alternative", () => {
    expect(checkSpanish("de nada", "por favor / de nada").ok).toBe(true);
  });
  it("accepts missing accents but gives a spelling tip", () => {
    const r = checkSpanish("como estas", "¿cómo estás? (a un hombre)");
    expect(r.ok).toBe(true);
    expect(r.tip).toBeDefined();
  });
  it("rejects wrong answers", () => {
    expect(checkSpanish("pan", "agua").ok).toBe(false);
  });
});

describe("vowel marks", () => {
  it("hiding vowel marks keeps the letters", () => {
    expect(stripNiqqud("שָׁלוֹם")).toBe("שלום");
  });
});
