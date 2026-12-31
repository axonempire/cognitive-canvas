import { fireEvent, render } from "@testing-library/react";
import App from "./App";

const renderPage = () => {
  const { container } = render(<App />);
  const linksTo = (prefix: string) =>
    Array.from(container.querySelectorAll<HTMLAnchorElement>("a"), link => link.getAttribute("href") ?? "")
      .filter(href => href.startsWith(prefix));
  return { container, linksTo };
};

describe("page", () => {
  it("has a target for every link that stays on the page", () => {
    const { linksTo } = renderPage();
    const targets = linksTo("#").map(href => href.slice(1));
    expect(targets).toContain("substrate");
    expect(targets.filter(id => !document.getElementById(id))).toEqual([]);
  });

  it("numbers the papers in the order the page cites them", () => {
    const { container, linksTo } = renderPage();
    const cited = [...new Set(linksTo("#ref-"))].map(href => href.slice(1));
    const listed = Array.from(container.querySelectorAll("details li"), item => item.id);
    expect(cited).toEqual(listed);
  });

  it("opens the list of papers when a citation is clicked", () => {
    const { container } = renderPage();
    const list = container.querySelector("details")!;
    expect(list.open).toBe(false);
    fireEvent.click(container.querySelector('a[href^="#ref-"]')!);
    expect(list.open).toBe(true);
  });
});
