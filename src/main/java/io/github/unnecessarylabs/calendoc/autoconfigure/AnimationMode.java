package io.github.unnecessarylabs.calendoc.autoconfigure;

/** Where animations play. Visitors can switch modes from the header when allowed. */
public enum AnimationMode {
    /** Effects over the whole page. */
    FULL,
    /** Effects stay inside the header bar. */
    HEADER,
    /** No animations at all (colors and logos still follow the theme). */
    OFF
}
