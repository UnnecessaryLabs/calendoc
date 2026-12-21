package compat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.ClassUtils;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CompatTest {

    private static final boolean SPRINGDOC = ClassUtils.isPresent(
            "org.springdoc.core.configuration.SpringDocConfiguration", CompatTest.class.getClassLoader());

    @Autowired
    TestRestTemplate http;

    @Test
    void applicationStartsAndServesCalendoc() {
        ResponseEntity<String> page = http.getForEntity("/calendoc", String.class);
        assertThat(page.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(page.getBody()).containsIgnoringCase("calendoc");
        assertThat(http.getForEntity("/calendoc/config.json", String.class).getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Test
    void apiDocsListTheAppButNotCalendoc() {
        if (!SPRINGDOC) {
            return;
        }
        ResponseEntity<String> docs = http.getForEntity("/v3/api-docs", String.class);
        assertThat(docs.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(docs.getBody()).contains("/coffee").doesNotContain("/calendoc");
    }

    @Test
    void swaggerUiUrlShowsCalendoc() {
        if (!SPRINGDOC) {
            return;
        }
        ResponseEntity<String> page = http.getForEntity("/swagger-ui.html", String.class);
        assertThat(page.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(page.getBody()).containsIgnoringCase("calendoc");
    }
}
