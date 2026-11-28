/* Horizontal align modes for cover, contain, bit masks */
export enum HorizontalAlign {
  LEFT = 1,
  CENTER = 2,
  RIGHT = 4,
}

/* Vertical align modes for cover, contain, bit masks */
export enum VerticalAlign {
  TOP = 8,
  MIDDLE = 16,
  BOTTOM = 32,
}

/**
 * Parse an alignment bitmask into per-axis multipliers, shared by `cover`
 * and `contain` so both read the same flag bits. The horizontal flags live
 * in the low three bits, the vertical flags in the bits above them.
 *
 * The returned multipliers are 0 (start), 1 (center) or 2 (end) and are
 * applied to half of the leftover space.
 *
 * Note: historically this only throws when *neither* direction carries
 * exactly one flag, so a combination like `LEFT | RIGHT` keeps working as
 * long as the vertical axis has a single flag (and resolves to the
 * highest set bit, e.g. right). Existing callers depend on this — do not
 * tighten the check to one flag per direction.
 */
export function parseAlign(align: number) {
  const hbits = align & ((1 << 3) - 1);
  const vbits = align >> 3;

  // check if more flags than one is in the bit sets
  if (
    !(
      (hbits !== 0 && !(hbits & (hbits - 1))) ||
      (vbits !== 0 && !(vbits & (vbits - 1)))
    )
  ) {
    throw new Error("only use one flag per alignment direction");
  }

  return {
    /** horizontal multiplier: 0 left, 1 center, 2 right */
    alignH: hbits >> 1, // 0, 1, 2
    /** vertical multiplier: 0 top, 1 middle, 2 bottom */
    alignV: vbits >> 1, // 0, 1, 2
  };
}

/**
 * How to blend two images together
 */
export enum BlendMode {
  /**
   * Composite the source image over the destination image.
   * This is the default value. It represents the most intuitive case, where shapes are painted on top of what is below, with transparent areas showing the destination layer.
   */
  SRC_OVER = "srcOver",
  /** Composite the source image under the destination image. */
  DST_OVER = "dstOver",
  /**
   * Multiply the color components of the source and destination images.
   * This can only result in the same or darker colors (multiplying by white, 1.0, results in no change; multiplying by black, 0.0, results in black).
   * When compositing two opaque images, this has similar effect to overlapping two transparencies on a projector.
   *
   * This mode is useful for coloring shadows.
   */
  MULTIPLY = "multiply",
  /**
   * The Add mode adds the color information of the base layers and the blending layer.
   * In digital terms, adding color increases the brightness.
   */
  ADD = "add",
  /**
   * Multiply the inverse of the components of the source and destination images, and inverse the result.
   * Inverting the components means that a fully saturated channel (opaque white) is treated as the value 0.0, and values normally treated as 0.0 (black, transparent) are treated as 1.0.
   * This is essentially the same as modulate blend mode, but with the values of the colors inverted before the multiplication and the result being inverted back before rendering.
   * This can only result in the same or lighter colors (multiplying by black, 1.0, results in no change; multiplying by white, 0.0, results in white). Similarly, in the alpha channel, it can only result in more opaque colors.
   * This has similar effect to two projectors displaying their images on the same screen simultaneously.
   */
  SCREEN = "screen",
  /**
   * Multiply the components of the source and destination images after adjusting them to favor the destination.
   * Specifically, if the destination value is smaller, this multiplies it with the source value, whereas is the source value is smaller, it multiplies the inverse of the source value with the inverse of the destination value, then inverts the result.
   * Inverting the components means that a fully saturated channel (opaque white) is treated as the value 0.0, and values normally treated as 0.0 (black, transparent) are treated as 1.0.
   *
   * The Overlay mode behaves like Screen mode in bright areas, and like Multiply mode in darker areas.
   * With this mode, the bright areas will look brighter and the dark areas will look darker.
   */
  OVERLAY = "overlay",
  /**
   * Composite the source and destination image by choosing the lowest value from each color channel.
   * The opacity of the output image is computed in the same way as for srcOver.
   */
  DARKEN = "darken",
  /**
   * Composite the source and destination image by choosing the highest value from each color channel.
   * The opacity of the output image is computed in the same way as for srcOver.
   */
  LIGHTEN = "lighten",
  /**
   * Multiply the components of the source and destination images after adjusting them to favor the source.
   * Specifically, if the source value is smaller, this multiplies it with the destination value, whereas is the destination value is smaller, it multiplies the inverse of the destination value with the inverse of the source value, then inverts the result.
   * Inverting the components means that a fully saturated channel (opaque white) is treated as the value 0.0, and values normally treated as 0.0 (black, transparent) are treated as 1.0.
   *
   * The effect of the Hard light mode depends on the density of the superimposed color. Using bright colors on the blending layer will create a brighter effect like the Screen modes, while dark colors will create darker colors like the Multiply mode.
   */
  HARD_LIGHT = "hardLight",
  /**
   * Subtract the smaller value from the bigger value for each channel.
   * Compositing black has no effect; compositing white inverts the colors of the other image.
   * The opacity of the output image is computed in the same way as for srcOver.
   * The effect is similar to exclusion but harsher.
   */
  DIFFERENCE = "difference",
  /**
   * Subtract double the product of the two images from the sum of the two images.
   * Compositing black has no effect; compositing white inverts the colors of the other image.
   * The opacity of the output image is computed in the same way as for srcOver.
   * The effect is similar to difference but softer.
   */
  EXCLUSION = "exclusion",
}
