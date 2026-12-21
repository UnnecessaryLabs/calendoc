package io.github.unnecessarylabs.calendoc.theme;

import java.util.List;

/**
 * Colors applied to the page as CSS variables.
 *
 * @param primary      buttons, links, highlights
 * @param accent       secondary highlights
 * @param background   page background
 * @param surface      cards and panels
 * @param text         main text color
 * @param header       header bar background
 * @param effectColors colors used by animated effects (snowflakes, confetti, hearts...)
 */
public record Palette(String primary, String accent, String background, String surface,
                      String text, String header, List<String> effectColors) {

    public Palette {
        effectColors = effectColors == null ? List.of() : List.copyOf(effectColors);
    }
}
