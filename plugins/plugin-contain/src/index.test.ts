import { expect, test, describe } from "vitest";

import { makeTestImage } from "@jimp/test-utils";
import { HorizontalAlign, VerticalAlign, createJimp } from "@jimp/core";

import { methods } from "./index.js";

const jimp = createJimp({ plugins: [methods] });

describe("All align combinations for contain", () => {
  const vertical = jimp.fromBitmap(
    makeTestImage(
      "▴▴▴▴▸▸▸▸",
      "▴▴▴▴▸▸▸▸",
      "▴▴▴▴▸▸▸▸",
      "▴▴▴▴▸▸▸▸",
      "▴▴▴▴▸▸▸▸",
      "▴▴▴▴▸▸▸▸",
      "▾▾▾▾◆◆◆◆",
      "▾▾▾▾◆◆◆◆",
      "▾▾▾▾◆◆◆◆",
      "▾▾▾▾◆◆◆◆",
      "▾▾▾▾◆◆◆◆",
      "▾▾▾▾◆◆◆◆",
    ),
  );
  // stores the Jimp instances of the JGD images above.
  const horizontal = jimp.fromBitmap(
    makeTestImage(
      "▴▴▴▴▴▴▸▸▸▸▸▸",
      "▴▴▴▴▴▴▸▸▸▸▸▸",
      "▴▴▴▴▴▴▸▸▸▸▸▸",
      "▴▴▴▴▴▴▸▸▸▸▸▸",
      "▾▾▾▾▾▾◆◆◆◆◆◆",
      "▾▾▾▾▾▾◆◆◆◆◆◆",
      "▾▾▾▾▾▾◆◆◆◆◆◆",
      "▾▾▾▾▾▾◆◆◆◆◆◆",
    ),
  );

  const tests: Array<
    [keyof typeof HorizontalAlign, keyof typeof VerticalAlign]
  > = [
    ["LEFT", "TOP"],
    ["CENTER", "TOP"],
    ["RIGHT", "TOP"],
    ["LEFT", "MIDDLE"],
    ["CENTER", "MIDDLE"],
    ["RIGHT", "MIDDLE"],
    ["LEFT", "BOTTOM"],
    ["CENTER", "BOTTOM"],
    ["RIGHT", "BOTTOM"],
  ];

  tests.forEach(([horizontalAlign, verticalAlign]) => {
    const align = horizontalAlign + " " + verticalAlign;
    const alignValue =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (HorizontalAlign as any)[horizontalAlign] |
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (VerticalAlign as any)[verticalAlign];

    test("vertical contain aligned to " + align, () => {
      expect(
        vertical.clone().contain({ w: 6, h: 6, align: alignValue }),
      ).toMatchSnapshot();
    });

    test("horizontal contain aligned to " + align, () => {
      expect(
        horizontal.clone().contain({ w: 6, h: 6, align: alignValue }),
      ).toMatchSnapshot();
    });
  });
});

describe("contain shared alignment flags", () => {
  // 2x2 plate: top-left red, top-right green,
  // bottom-left blue, bottom-right yellow.
  const makePlate = () => {
    const image = jimp.fromBitmap({
      width: 2,
      height: 2,
      data: [0xff0000ff, 0x00ff00ff, 0x0000ffff, 0xffff00ff],
    });
    image.background = 0x112233ff;
    return image;
  };

  const leftRightMiddle =
    HorizontalAlign.LEFT | HorizontalAlign.RIGHT | VerticalAlign.MIDDLE;

  test("LEFT and RIGHT together with MIDDLE keeps output stuck to the right", () => {
    const out = makePlate().contain({ w: 6, h: 4, align: leftRightMiddle });

    expect(out.getPixelColor(0, 0)).toBe(0x112233ff);
    expect(out.getPixelColor(2, 0)).toBe(0xff0000ff);
    expect(out.getPixelColor(5, 3)).toBe(0xffff00ff);
  });

  test("LEFT and RIGHT together without a vertical flag throws", () => {
    expect(() =>
      makePlate().contain({
        w: 6,
        h: 4,
        align: HorizontalAlign.LEFT | HorizontalAlign.RIGHT,
      }),
    ).toThrow("only use one flag per alignment direction");
  });

  test("default alignment keeps its current placement", () => {
    const out = makePlate().contain({ w: 6, h: 4 });

    expect(out.getPixelColor(0, 0)).toBe(0x112233ff);
    expect(out.getPixelColor(1, 0)).toBe(0xff0000ff);
    expect(out.getPixelColor(5, 3)).toBe(0x112233ff);
  });
});
