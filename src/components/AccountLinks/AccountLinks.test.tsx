import { screen } from "@testing-library/react";
import { env } from "../../configs/env";
import { meFixture } from "../../test/fixtures";
import { renderPage, signedInAuth } from "../../test/render";
import { AccountLinks } from "./index";

const renderLinks = (hasCompany: boolean, portalUrl = "https://conta.maaxis.test/") =>
  renderPage(<AccountLinks companyLabel="Portal da empresa" />, { auth: signedInAuth({ me: meFixture({ hasCompany }), portalUrl }) });

describe("AccountLinks", () => {
  it("'Minha conta' abre a página deste app, nunca a raiz do portal", () => {
    renderLinks(false);

    expect(screen.getByRole("link", { name: "Minha conta" })).toHaveAttribute(
      "href",
      `https://conta.maaxis.test/conta/${env.MAAXIS_CLIENT_ID}`,
    );
  });

  it("sem vínculo com empresa não oferece o portal dela", () => {
    renderLinks(false);

    expect(screen.queryByRole("link", { name: "Portal da empresa" })).toBeNull();
  });

  it("com vínculo com empresa oferece o portal", () => {
    renderLinks(true);

    expect(screen.getByRole("link", { name: "Portal da empresa" })).toHaveAttribute("href", "https://conta.maaxis.test");
  });

  it("sem portal configurado não mostra link nenhum", () => {
    renderLinks(true, "");

    expect(screen.queryByRole("link")).toBeNull();
  });
});
