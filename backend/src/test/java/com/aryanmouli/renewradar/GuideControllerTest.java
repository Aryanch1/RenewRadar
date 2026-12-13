package com.aryanmouli.renewradar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

class GuideControllerTest {

  private static GuideController controller() {
    GeminiClient gemini = new GeminiClient("", "gemini-3.5-flash-lite",
        "https://generativelanguage.googleapis.com/v1beta/openai/",
        HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build(),
        new ObjectMapper());
    return new GuideController(gemini, new GuideWriter());
  }

  @Test
  void healthReturnsOk() {
    Map<String, String> health = controller().health();
    assertEquals("ok", health.get("status"));
    assertEquals("renewradar", health.get("app"));
  }

  @Test
  void guideWithoutKeyReturnsDemoGuide() {
    ResponseEntity<GuideDtos.GuideResponse> r = controller().guide(
        new GuideDtos.GuideRequest("Passport", "Passport", "", 214));
    assertEquals(HttpStatus.OK, r.getStatusCode());
    assertEquals("demo", r.getBody().source());
    assertTrue(r.getBody().steps().size() >= 4);
  }

  @Test
  void emptyInputIs400() {
    ResponseEntity<GuideDtos.GuideResponse> r = controller().guide(
        new GuideDtos.GuideRequest("", "", "", null));
    assertEquals(HttpStatus.BAD_REQUEST, r.getStatusCode());
  }

  @Test
  void nullRequestIs400() {
    ResponseEntity<GuideDtos.GuideResponse> r = controller().guide(null);
    assertEquals(HttpStatus.BAD_REQUEST, r.getStatusCode());
  }

  @Test
  void noticeOnlyInputStillAnswers() {
    ResponseEntity<GuideDtos.GuideResponse> r = controller().guide(
        new GuideDtos.GuideRequest("", "", "Please renew before the end of the month.", 20));
    assertEquals(HttpStatus.OK, r.getStatusCode());
    assertTrue(r.getBody().summary().contains("cross check"));
  }
}
