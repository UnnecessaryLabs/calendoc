package io.github.unnecessarylabs.calendoc.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collection;
import java.util.Set;

/**
 * Serves Calendoc on Swagger UI's well-known URLs ({@code /swagger-ui.html}, {@code /swagger-ui/index.html}),
 * so existing bookmarks and links keep working.
 * <p>
 * A filter rather than a controller mapping: springdoc's UI module already maps those paths, and a second
 * mapping would fail at startup. Add {@code ?classic} to any of those URLs to reach the original Swagger UI.
 */
public class SwaggerUiTakeoverFilter extends OncePerRequestFilter {

    /** How the well-known Swagger UI URLs are handled. */
    public enum Mode {
        /** Show Calendoc at the same URL (default). */
        FORWARD,
        /** Send the browser to calendoc.path. */
        REDIRECT,
        /** Leave Swagger UI's URLs alone. */
        OFF
    }

    public static final String CLASSIC_PARAM = "classic";

    private final Set<String> paths;
    private final String target;
    private final Mode mode;

    public SwaggerUiTakeoverFilter(Collection<String> paths, String target, Mode mode) {
        this.paths = Set.copyOf(paths);
        this.target = target;
        this.mode = mode;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (mode == Mode.OFF) return true;
        String method = request.getMethod();
        if (!"GET".equals(method) && !"HEAD".equals(method)) return true;
        if (request.getParameter(CLASSIC_PARAM) != null) return true;
        return !paths.contains(pathWithinApp(request));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (mode == Mode.REDIRECT) {
            String query = request.getQueryString();
            response.sendRedirect(request.getContextPath() + target + (query == null ? "" : "?" + query));
        } else {
            request.getRequestDispatcher(target).forward(request, response);
        }
    }

    static String pathWithinApp(HttpServletRequest request) {
        String uri = request.getRequestURI();
        String ctx = request.getContextPath();
        return ctx != null && !ctx.isEmpty() && uri.startsWith(ctx) ? uri.substring(ctx.length()) : uri;
    }
}
