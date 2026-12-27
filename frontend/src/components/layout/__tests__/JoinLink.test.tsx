import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import az from "../../../../messages/az.json";
import { JoinLink } from "../JoinLink";
import { useSignedIn } from "../useSignedIn";

vi.mock("../useSignedIn", () => ({ useSignedIn: vi.fn() }));

const show = (signedIn: boolean) => {
  vi.mocked(useSignedIn).mockReturnValue(signedIn);
  render(
    <NextIntlClientProvider locale="az" messages={az} timeZone="UTC">
      <JoinLink />
    </NextIntlClientProvider>,
  );
};

describe("JoinLink", () => {
  it("invites a visitor to sign up", () => {
    show(false);
    expect(screen.getByRole("link", { name: "Qeydiyyatdan keç" })).toHaveAttribute("href", "/az/qeydiyyat");
  });

  it("takes a signed-in student to their profile", () => {
    show(true);
    expect(screen.getByRole("link", { name: "Profilini aç" })).toHaveAttribute("href", "/az/profil");
  });
});
