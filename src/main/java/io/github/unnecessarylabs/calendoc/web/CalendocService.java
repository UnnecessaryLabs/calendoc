package io.github.unnecessarylabs.calendoc.web;

import io.github.unnecessarylabs.calendoc.autoconfigure.CalendocProperties;
import io.github.unnecessarylabs.calendoc.theme.ResolvedTheme;
import io.github.unnecessarylabs.calendoc.theme.ThemeKind;
import io.github.unnecessarylabs.calendoc.theme.ThemeRegistry;
import io.github.unnecessarylabs.calendoc.theme.ThemeResolver;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.URI;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Builds what the page needs: the active theme, the theme list and the header links. */
public class CalendocService {

    private static final Logger log = LoggerFactory.getLogger(CalendocService.class);

    private final CalendocProperties properties;
    private final ThemeRegistry registry;
    private final ThemeResolver resolver;
    private final Clock clock;
    private final String title;
    private final String apiDocsPath;
    private final List<CalendocConfig.LinkView> links;
    private final CalendocConfig.FontView font;

    public CalendocService(CalendocProperties properties, ThemeRegistry registry, Clock clock,
                           String title, String apiDocsPath) {
        this.properties = properties;
        this.registry = registry;
        this.resolver = new ThemeResolver(registry, properties.getHemisphere());
        this.clock = clock;
        this.title = title;
        this.apiDocsPath = apiDocsPath;
        this.links = sanitize(properties.getLinks());
        this.font = font(properties.getFont());
        if (!"auto".equalsIgnoreCase(properties.getTheme()) && registry.find(properties.getTheme()).isEmpty()) {
            log.warn("calendoc.theme '{}' is not a known theme; falling back to auto", properties.getTheme());
        }
    }

    public String title() {
        return title;
    }

    /**
     * @param requested theme id from the page (picker or {@code ?theme=}), may be null or "auto"
     * @param contextPath servlet context path, used to build URLs
     */
    public CalendocConfig config(String requested, String contextPath) {
        LocalDate today = properties.getDate() != null ? properties.getDate() : LocalDate.now(clock);
        String pinnedId = pick(requested);
        ResolvedTheme t = pinnedId == null
                ? resolver.resolve(today)
                : resolver.resolveFixed(pinnedId, today).orElseGet(() -> resolver.resolve(today));

        List<CalendocConfig.ThemeOption> options = registry.all().stream()
                .map(th -> new CalendocConfig.ThemeOption(th.id(), th.name(),
                        th.kind() == ThemeKind.SEASON ? "season" : "holiday", th.country()))
                .toList();

        String base = basePath(contextPath);
        return new CalendocConfig(
                title,
                new CalendocConfig.ActiveTheme(t.id(), t.name(), t.palette(), t.effects(), t.seasonId(), t.holidayId()),
                pinnedId != null,
                options,
                properties.isThemeSwitcher(),
                properties.getAnimation().name().toLowerCase(Locale.ROOT),
                properties.isAnimationSwitcher(),
                properties.isSearch(),
                links,
                properties.isServersBar(),
                docExpansion(properties.getDocExpansion()),
                font,
                contextPath + normalize(apiDocsPath) + "/swagger-config",
                base + "/swagger-ui",
                today.toString());
    }

    public String basePath(String contextPath) {
        return (contextPath == null ? "" : contextPath) + normalize(properties.getPath());
    }

    private String pick(String requested) {
        if (requested != null && !requested.isBlank() && !"auto".equalsIgnoreCase(requested)
                && registry.find(requested).isPresent()) {
            return requested;
        }
        String configured = properties.getTheme();
        if (configured != null && !"auto".equalsIgnoreCase(configured) && registry.find(configured).isPresent()) {
            return configured;
        }
        return null;
    }

    static String normalize(String path) {
        if (path == null || path.isBlank()) return "";
        String p = path.startsWith("/") ? path : "/" + path;
        return p.endsWith("/") ? p.substring(0, p.length() - 1) : p;
    }

    static String docExpansion(String value) {
        String v = value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
        return List.of("none", "list", "full").contains(v) ? v : "none";
    }

    static CalendocConfig.FontView font(CalendocProperties.Font f) {
        String css = f.getCssUrl();
        if (css != null && !css.isBlank() && !css.trim().toLowerCase(Locale.ROOT).startsWith("https://")) {
            log.warn("Ignoring calendoc.font.css-url: only https URLs are allowed");
            css = null;
        }
        return new CalendocConfig.FontView(blankToNull(f.getFamily()), blankToNull(f.getMonoFamily()), blankToNull(css));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    static List<CalendocConfig.LinkView> sanitize(List<CalendocProperties.Link> raw) {
        List<CalendocConfig.LinkView> out = new ArrayList<>();
        if (raw == null) return out;
        for (CalendocProperties.Link l : raw) {
            if (l.getUrl() == null || l.getUrl().isBlank()) continue;
            String type = l.getType() == null ? "url" : l.getType().toLowerCase(Locale.ROOT);
            String url = l.getUrl().trim();
            if ("email".equals(type) && !url.contains(":")) {
                url = "mailto:" + url;
            }
            String scheme;
            try {
                scheme = URI.create(url).getScheme();
            } catch (IllegalArgumentException e) {
                scheme = null;
            }
            if (scheme == null || !List.of("http", "https", "mailto").contains(scheme.toLowerCase(Locale.ROOT))) {
                log.warn("Ignoring calendoc link '{}': only http, https and mailto URLs are allowed", l.getLabel());
                continue;
            }
            String label = l.getLabel() == null || l.getLabel().isBlank() ? type : l.getLabel();
            out.add(new CalendocConfig.LinkView(type, label, url));
        }
        return List.copyOf(out);
    }
}
