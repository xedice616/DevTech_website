import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderIntl } from "@/test/render";
import { expectNoAxeViolations } from "@/test/axe";
import { Lumi } from "../Lumi";

describe("Lumi", () => {
  it("is only a picture without lines", () => {
    const { container } = renderIntl(<Lumi sizes="10rem" />);
    expect(container.querySelector(".lumi")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says its lines one after another, announces them, then goes quiet", async () => {
    const user = userEvent.setup();
    renderIntl(<Lumi sizes="10rem" lines={["home", "paths"]} />, { locale: "en" });
    const lumi = screen.getByRole("button", { name: "Talk to Lumi" });
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();
    await user.click(lumi);
    expect(status).toHaveTextContent("I’m Lumi");
    await user.click(lumi);
    expect(status).toHaveTextContent("explained briefly below");
    await user.click(lumi);
    expect(status).toBeEmptyDOMElement();
  });

  it("has no axe violations", async () => {
    const { container } = renderIntl(<Lumi sizes="10rem" lines={["faq"]} />);
    await expectNoAxeViolations(container);
  });
});
