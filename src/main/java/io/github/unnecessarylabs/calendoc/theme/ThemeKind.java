package io.github.unnecessarylabs.calendoc.theme;

/**
 * A {@link #SEASON} is the base layer that always applies; a {@link #HOLIDAY}
 * (special day) is layered on top of it for a short period.
 */
public enum ThemeKind {
    SEASON,
    HOLIDAY
}
