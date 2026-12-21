package io.github.unnecessarylabs.calendoc.web;

import io.swagger.v3.oas.annotations.Hidden;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Serves the Calendoc page, its JSON config and its static files.
 * Everything lives under {@code calendoc.path}, so a single security rule covers it.
 */
@Hidden // Calendoc's own endpoints must not show up in the app's API docs
@Controller
@RequestMapping("${calendoc.path:/calendoc}")
public class CalendocController {

    private static final java.util.Set<String> SWAGGER_FILES =
            java.util.Set.of("swagger-ui-bundle.js", "swagger-ui-standalone-preset.js", "swagger-ui.css");

    private final CalendocService service;
    private final SwaggerUiLocator swaggerUi;
    private final String template;

    public CalendocController(CalendocService service, SwaggerUiLocator swaggerUi) {
        this.service = service;
        this.swaggerUi = swaggerUi;
        this.template = read("calendoc/index.html");
    }

    @GetMapping(value = {"", "/"}, produces = MediaType.TEXT_HTML_VALUE)
    @ResponseBody
    public ResponseEntity<String> page(HttpServletRequest request) {
        String base = service.basePath(request.getContextPath());
        String html = template
                .replace("{{title}}", escape(service.title()))
                .replace("{{base}}", escape(base));
        return ResponseEntity.ok().cacheControl(CacheControl.noCache()).body(html);
    }

    @GetMapping(value = "/config.json", produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public ResponseEntity<CalendocConfig> config(@RequestParam(name = "theme", required = false) String theme,
                                                 HttpServletRequest request) {
        return ResponseEntity.ok().cacheControl(CacheControl.noCache())
                .body(service.config(theme, request.getContextPath()));
    }

    @GetMapping("/assets/{name:[a-z0-9-]+\\.(?:js|css)}")
    @ResponseBody
    public ResponseEntity<Resource> asset(@PathVariable("name") String name) {
        Resource r = new ClassPathResource("calendoc/assets/" + name);
        return r.exists() ? cached(r, name) : ResponseEntity.notFound().build();
    }

    @GetMapping("/swagger-ui/{name:[a-z-]+\\.(?:js|css)}")
    @ResponseBody
    public ResponseEntity<Resource> swaggerUi(@PathVariable("name") String name) {
        if (!SWAGGER_FILES.contains(name)) {
            return ResponseEntity.notFound().build();
        }
        return swaggerUi.resource(name)
                .map(r -> cached(r, name))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private static ResponseEntity<Resource> cached(Resource r, String name) {
        MediaType type = name.endsWith(".css") ? MediaType.valueOf("text/css")
                : MediaType.valueOf("text/javascript");
        return ResponseEntity.ok()
                .contentType(type)
                .cacheControl(CacheControl.maxAge(Duration.ofHours(1)))
                .body(r);
    }

    private static String read(String path) {
        try (var in = new ClassPathResource(path).getInputStream()) {
            return StreamUtils.copyToString(in, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Calendoc template missing: " + path, e);
        }
    }

    static String escape(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }
}
