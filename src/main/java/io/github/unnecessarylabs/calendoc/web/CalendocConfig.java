package io.github.unnecessarylabs.calendoc.web;

import io.github.unnecessarylabs.calendoc.theme.Palette;

import java.util.List;

/** JSON sent to the page at {@code <path>/config.json}. */
public record CalendocConfig(
        String title,
        ActiveTheme theme,
        boolean pinned,
        List<ThemeOption> themes,
        boolean themeSwitcher,
        String animation,
        boolean animationSwitcher,
        boolean search,
        List<LinkView> links,
        boolean serversBar,
        String docExpansion,
        FontView font,
        String swaggerConfigUrl,
        String swaggerUiBase,
        String today) {

    public record ActiveTheme(String id, String name, Palette palette, List<String> effects,
                              String season, String holiday) {
    }

    public record ThemeOption(String id, String name, String kind, String country) {
    }

    public record FontView(String family, String monoFamily, String cssUrl) {
    }

    public record LinkView(String type, String label, String url) {
    }
}
