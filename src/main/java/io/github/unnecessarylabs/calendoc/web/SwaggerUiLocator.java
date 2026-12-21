package io.github.unnecessarylabs.calendoc.web;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import java.io.IOException;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Finds the Swagger UI files to serve.
 * <ol>
 *   <li>The application's own swagger-ui webjar (e.g. from springdoc's ui starter) wins, whatever its version.</li>
 *   <li>Otherwise the copy bundled inside the Calendoc jar is used.</li>
 * </ol>
 * {@code calendoc.swagger-ui=bundled} forces the bundled copy; {@code app} forces the application's webjar.
 */
public class SwaggerUiLocator {

    public enum Source { AUTO, APP, BUNDLED }

    private static final Logger log = LoggerFactory.getLogger(SwaggerUiLocator.class);
    private static final Pattern VERSION = Pattern.compile("/webjars/swagger-ui/([^/]+)/swagger-ui-bundle\\.js");
    static final String BUNDLED = "calendoc/swagger-ui-bundled/";

    private final String basePath;
    private final String description;

    public SwaggerUiLocator() {
        this(Source.AUTO);
    }

    public SwaggerUiLocator(Source source) {
        Optional<String> appVersion = source == Source.BUNDLED ? Optional.empty() : detectAppWebjar();
        boolean bundledPresent = new ClassPathResource(BUNDLED + "swagger-ui-bundle.js").exists();
        if (appVersion.isPresent()) {
            basePath = "META-INF/resources/webjars/swagger-ui/" + appVersion.get() + "/";
            description = "application webjar " + appVersion.get();
        } else if (source != Source.APP && bundledPresent) {
            basePath = BUNDLED;
            description = "bundled copy";
        } else {
            basePath = null;
            description = "none";
            log.warn("Calendoc found no Swagger UI files (calendoc.swagger-ui={}).", source.name().toLowerCase());
        }
        log.info("Calendoc serves Swagger UI from the {}", description);
    }

    public Optional<Resource> resource(String fileName) {
        if (basePath == null) return Optional.empty();
        Resource r = new ClassPathResource(basePath + fileName);
        return r.exists() ? Optional.of(r) : Optional.empty();
    }

    /** e.g. "application webjar 5.17.14" or "bundled copy". */
    public String description() {
        return description;
    }

    private static Optional<String> detectAppWebjar() {
        try {
            Resource[] found = new PathMatchingResourcePatternResolver()
                    .getResources("classpath*:META-INF/resources/webjars/swagger-ui/*/swagger-ui-bundle.js");
            return Arrays.stream(found)
                    .map(SwaggerUiLocator::versionOf)
                    .flatMap(Optional::stream)
                    .max(Comparator.naturalOrder());
        } catch (IOException e) {
            return Optional.empty();
        }
    }

    private static Optional<String> versionOf(Resource r) {
        try {
            Matcher m = VERSION.matcher(r.getURL().toString());
            return m.find() ? Optional.of(m.group(1)) : Optional.empty();
        } catch (IOException e) {
            return Optional.empty();
        }
    }
}
