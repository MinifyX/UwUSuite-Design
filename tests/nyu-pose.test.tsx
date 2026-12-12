import { render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { EmptyState } from "../src/components/EmptyState";
import { Wordmark } from "../src/components/Wordmark";
import { Nyu, NYU_APP_POSES, NYU_POSES, NYU_SCENES, NyuBusy, NyuScene, scenePose, setNyuPoses } from "../src/nyu/Nyu";
import { ROOT } from "./tokens";

const fake = (name: string) => ({ src: `/n/${name}.webp`, src2x: `/n/${name}@2x.webp`, width: 175, height: 256 });
const all = Object.fromEntries(NYU_POSES.map((pose) => [pose, fake(pose)]));

afterEach(() => setNyuPoses({}, { app: "box" }));

describe("Nyu poses", () => {
  it("draws a registered pose sharp and without layout jump", () => {
    setNyuPoses(all);
    const img = render(<Nyu pose="froh" size={120} />).container.querySelector("img")!;
    expect(img.getAttribute("src")).toBe("/n/froh.webp");
    expect(img.getAttribute("srcset")).toBe("/n/froh.webp 1x, /n/froh@2x.webp 2x");
    expect([img.getAttribute("width"), img.getAttribute("height"), img.style.height]).toEqual(["175", "256", "120px"]);
    expect(img.getAttribute("alt")).toBe("");
  });

  it("leaves the size to CSS when none is given (EmptyState, app width rules)", () => {
    setNyuPoses(all);
    const img = render(<Nyu pose="froh" />).container.querySelector("img")!;
    expect(img.getAttribute("style")).toBeNull();
  });

  it("shows a labelled outline while nothing is registered", () => {
    const { container } = render(<Nyu pose="winkt" />);
    expect(container.querySelector("[data-nyu-missing]")?.textContent).toBe("winkt");
    expect(container.querySelector("img")).toBeNull();
  });

  it("ignores names that are not poses", () => {
    setNyuPoses({ fremd: fake("fremd"), froh: fake("froh") });
    expect(render(<Nyu pose="froh" />).container.querySelector("img")).not.toBeNull();
  });

  it("maps every scene to a pose, the app's prop, or nothing", () => {
    for (const pose of Object.values(NYU_SCENES))
      expect(pose === null || pose === "app" || NYU_POSES.includes(pose)).toBe(true);
    for (const pose of Object.values(NYU_APP_POSES)) expect(NYU_POSES).toContain(pose);
    setNyuPoses(all, { app: "terminal" });
    expect(scenePose("welcome")).toBe("terminal");
    expect(scenePose("offline")).toBe("traurig");
  });

  it("shows no Nyu for a real error", () => {
    setNyuPoses(all);
    const { container } = render(<EmptyState art={<NyuScene name="loadError" />} title="Laden fehlgeschlagen" />);
    expect(container.querySelector("img, [data-nyu-missing]")).toBeNull();
  });

  it("announces a longer wait", () => {
    setNyuPoses(all);
    const { getByRole } = render(<NyuBusy label="Verbinde …" />);
    expect(getByRole("status").textContent).toContain("Verbinde …");
    expect(getByRole("status").querySelector("img")?.className).toContain("nyu-bob");
  });

  it("lets the wordmark carry the app icon instead of Nyu", () => {
    const { container } = render(<Wordmark product="Mail" icon={<img src="/icon.svg" alt="" />} />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/icon.svg");
    expect(container.textContent).toBe("UwUMail");
  });

  it("keeps the pose motion behind no-preference and data-motion", () => {
    const css = readFileSync(join(ROOT, "src/css/nyu.css"), "utf8");
    const chibi = css.slice(css.indexOf("The chibi catgirl"));
    for (const [, selector] of chibi.matchAll(/([^{}]+)\{[^{}]*\banimation\s*:/g))
      expect(selector).toContain(':root:not([data-motion="reduced"])');
  });

  it("never ships pose images in this public package", () => {
    const files = readFileSync(join(ROOT, "package.json"), "utf8");
    expect(files).not.toMatch(/\.webp|@minifyx\/nyu/);
  });
});
