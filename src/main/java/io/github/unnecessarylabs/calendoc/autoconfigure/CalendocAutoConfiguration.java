package io.github.unnecessarylabs.calendoc.autoconfigure;

import io.github.unnecessarylabs.calendoc.theme.BuiltInThemes;
import io.github.unnecessarylabs.calendoc.theme.Theme;
import io.github.unnecessarylabs.calendoc.theme.ThemeRegistry;
import io.github.unnecessarylabs.calendoc.web.CalendocController;
import io.github.unnecessarylabs.calendoc.web.CalendocService;
import io.github.unnecessarylabs.calendoc.web.SwaggerUiLocator;
import io.github.unnecessarylabs.calendoc.web.SwaggerUiTakeoverFilter;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.core.env.Environment;
import org.springframework.util.ClassUtils;
import org.springframework.web.servlet.DispatcherServlet;

import java.time.Clock;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Registers the Calendoc page. Add the dependency and open {@code /calendoc}.
 * <p>
 * Extension points: declare {@link Theme} beans to add themes in code, or a
 * {@code Clock} bean named {@code calendocClock} to control "today" (handy in tests and demos).
 */
@AutoConfiguration
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@ConditionalOnClass(DispatcherServlet.class)
@ConditionalOnProperty(prefix = "calendoc", name = "enabled", havingValue = "true", matchIfMissing = true)
@EnableConfigurationProperties(CalendocProperties.class)
public class CalendocAutoConfiguration {

    private static final Logger log = LoggerFactory.getLogger(CalendocAutoConfiguration.class);

    @Bean
    @ConditionalOnMissingBean
    public ThemeRegistry calendocThemeRegistry(CalendocProperties properties, ObjectProvider<Theme> themeBeans) {
        List<Theme> custom = new ArrayList<>();
        themeBeans.orderedStream().forEach(custom::add);
        properties.getCustomThemes().forEach(c -> custom.add(c.toTheme()));
        return new ThemeRegistry(BuiltInThemes.all(), custom, properties.getCountries(), properties.getDisabledThemes());
    }

    @Bean
    @ConditionalOnMissingBean
    public CalendocService calendocService(CalendocProperties properties, ThemeRegistry registry,
                                           Environment environment,
                                           @Qualifier("calendocClock") ObjectProvider<Clock> clock) {
        ZoneId zone = properties.getTimeZone() != null ? properties.getTimeZone() : ZoneId.systemDefault();
        Clock effectiveClock = clock.getIfAvailable(() -> Clock.system(zone));
        String title = properties.getTitle() != null ? properties.getTitle()
                : environment.getProperty("spring.application.name", "API Documentation");
        String apiDocs = properties.getApiDocsPath() != null ? properties.getApiDocsPath()
                : environment.getProperty("springdoc.api-docs.path", "/v3/api-docs");
        if (properties.getApiDocsPath() == null && !springdocPresent()) {
            log.warn("Calendoc found no springdoc on the classpath, so {} will probably not exist and the page will be empty. "
                    + "Add org.springdoc:springdoc-openapi-starter-webmvc-ui (or -api), "
                    + "or point calendoc.api-docs-path at your OpenAPI document.", apiDocs);
        }
        log.info("Calendoc is available at {}", properties.getPath());
        return new CalendocService(properties, registry, effectiveClock, title, apiDocs);
    }

    private static boolean springdocPresent() {
        return ClassUtils.isPresent("org.springdoc.core.configuration.SpringDocConfiguration",
                CalendocAutoConfiguration.class.getClassLoader());
    }

    @Bean
    @ConditionalOnMissingBean
    public SwaggerUiLocator calendocSwaggerUiLocator(CalendocProperties properties) {
        return new SwaggerUiLocator(properties.getSwaggerUi());
    }

    /**
     * Shows Calendoc on /swagger-ui.html and friends. Runs after Spring Security's filter chain (order -100),
     * so the app's own rules for those URLs still apply.
     */
    @Bean
    public FilterRegistrationBean<SwaggerUiTakeoverFilter> calendocSwaggerUiTakeover(CalendocProperties properties,
                                                                                     Environment environment) {
        Set<String> paths = new LinkedHashSet<>();
        if (properties.getReplacePaths().isEmpty()) {
            paths.add(normalize(environment.getProperty("springdoc.swagger-ui.path", "/swagger-ui.html")));
            paths.add("/swagger-ui.html");
            paths.add("/swagger-ui");
            paths.add("/swagger-ui/");
            paths.add("/swagger-ui/index.html");
        } else {
            properties.getReplacePaths().forEach(p -> paths.add(normalize(p)));
        }
        paths.remove(normalize(properties.getPath()));
        String target = normalize(properties.getPath());
        log.info("Calendoc takes over {} ({}; add ?classic for the original Swagger UI)", paths,
                properties.getReplaceSwaggerUi().name().toLowerCase());
        FilterRegistrationBean<SwaggerUiTakeoverFilter> reg = new FilterRegistrationBean<>(
                new SwaggerUiTakeoverFilter(paths, target, properties.getReplaceSwaggerUi()));
        reg.setName("calendocSwaggerUiTakeover");
        reg.setOrder(0);
        return reg;
    }

    private static String normalize(String path) {
        if (path == null || path.isBlank()) return "/";
        String p = path.startsWith("/") ? path : "/" + path;
        return p.length() > 1 && p.endsWith("/") && !p.equals("/swagger-ui/") ? p.substring(0, p.length() - 1) : p;
    }

    @Bean
    @ConditionalOnMissingBean
    public CalendocController calendocController(CalendocService service, SwaggerUiLocator locator) {
        return new CalendocController(service, locator);
    }
}
