package io.github.unnecessarylabs.calendoc.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Bean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.application.name=Demo API",
        "calendoc.countries=TR",
        "calendoc.links[0].type=teams",
        "calendoc.links[0].label=Team channel",
        "calendoc.links[0].url=https://teams.microsoft.com/l/channel/abc",
        "calendoc.links[1].type=email",
        "calendoc.links[1].label=Mail us",
        "calendoc.links[1].url=team@example.com",
        "calendoc.links[2].type=url",
        "calendoc.links[2].label=Bad",
        "calendoc.links[2].url=javascript:alert(1)"
})
@AutoConfigureMockMvc
class CalendocWebTest {

    @Autowired
    MockMvc mvc;

    @Test
    void servesThePage() throws Exception {
        mvc.perform(get("/calendoc"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("<title>Demo API</title>")))
                .andExpect(content().string(containsString("data-base=\"/calendoc\"")));
    }

    @Test
    void picksTheThemeForToday() throws Exception {
        mvc.perform(get("/calendoc/config.json"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.theme.id").value("christmas"))
                .andExpect(jsonPath("$.theme.season").value("winter"))
                .andExpect(jsonPath("$.pinned").value(false))
                .andExpect(jsonPath("$.animation").value("full"))
                .andExpect(jsonPath("$.serversBar").value(false))
                .andExpect(jsonPath("$.docExpansion").value("none"))
                .andExpect(jsonPath("$.swaggerConfigUrl").value("/v3/api-docs/swagger-config"));
    }

    @Test
    void themeCanBePickedByTheVisitor() throws Exception {
        mvc.perform(get("/calendoc/config.json").param("theme", "tr-republic-day"))
                .andExpect(jsonPath("$.theme.id").value("tr-republic-day"))
                .andExpect(jsonPath("$.pinned").value(true));
    }

    @Test
    void keepsOnlySafeLinks() throws Exception {
        mvc.perform(get("/calendoc/config.json"))
                .andExpect(jsonPath("$.links", hasSize(2)))
                .andExpect(jsonPath("$.links[1].url").value("mailto:team@example.com"));
    }

    @Test
    void servesAssetsAndSwaggerUi() throws Exception {
        // springdoc's api starter brings no swagger-ui webjar, so this is the bundled copy
        mvc.perform(get("/calendoc/assets/calendoc.js")).andExpect(status().isOk());
        mvc.perform(get("/calendoc/swagger-ui/swagger-ui-bundle.js")).andExpect(status().isOk());
        mvc.perform(get("/calendoc/swagger-ui/index.html")).andExpect(status().isNotFound());
    }

    @Test
    void showsCalendocOnSwaggerUiUrls() throws Exception {
        mvc.perform(get("/swagger-ui.html")).andExpect(forwardedUrl("/calendoc"));
        mvc.perform(get("/swagger-ui/index.html")).andExpect(forwardedUrl("/calendoc"));
        mvc.perform(get("/swagger-ui.html").param("classic", "")).andExpect(forwardedUrl(null));
    }

    @Test
    void keepsItsOwnEndpointsOutOfTheApiDocs() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/hello']").exists())
                .andExpect(jsonPath("$.paths['/calendoc/config.json']").doesNotExist())
                .andExpect(jsonPath("$.components.schemas.CalendocConfig").doesNotExist());
    }

    @SpringBootConfiguration
    @EnableAutoConfiguration
    @Import(DemoApp.HelloController.class)
    static class DemoApp {
        @Bean
        Clock calendocClock() {
            return Clock.fixed(Instant.parse("2026-12-20T10:00:00Z"), ZoneOffset.UTC);
        }

        @RestController
        static class HelloController {
            @GetMapping("/hello")
            String hello() {
                return "hi";
            }
        }
    }
}
