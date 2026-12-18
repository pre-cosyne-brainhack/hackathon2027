import { describe, expect, it } from "vitest";
import { APPLICATION_URL, CLOSED_STATE, applyState } from "../../src/lib/applications";

describe("applyState", () => {
  it("stays closed while there is no application form", () => {
    expect(applyState(null)).toEqual(CLOSED_STATE);
    expect(applyState(null).href).toBe(null);
  });

  it("points at the form once there is one", () => {
    const state = applyState("https://forms.example/apply");
    expect(state.href).toBe("https://forms.example/apply");
    expect(state.label).toBe("Apply now");
    expect(state.status.join(" ")).toMatch(/open/i);
  });

  it("ships with applications open, on the announced form", () => {
    expect(APPLICATION_URL).toBe(
      "https://docs.google.com/forms/d/e/1FAIpQLSdP4zEL8aSW6fsesEl6ppULgQ_p0eRcb80yjy1MruHx60aSMg/viewform?usp=dialog",
    );
  });
});
