package com.aryanmouli.renewradar;

import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * Guide endpoints. POST /api/guide answers with a live Gemini guide
 * when GEMINI_API_KEY is set, and with the honest rule-based demo
 * guide otherwise — the app always says which mode answered. Empty
 * input (no document type and no notice text) is a 400.
 */
@RestController
public class GuideController {

  private final GeminiClient gemini;
  private final GuideWriter writer;

  public GuideController(GeminiClient gemini, GuideWriter writer) {
    this.gemini = gemini;
    this.writer = writer;
  }

  @GetMapping("/health")
  public Map<String, String> health() {
    return Map.of("status", "ok", "app", "renewradar");
  }

  @GetMapping("/api/health")
  public Map<String, String> apiHealth() {
    return health();
  }

  @PostMapping(value = "/api/guide", consumes = MediaType.APPLICATION_JSON_VALUE)
  public ResponseEntity<GuideDtos.GuideResponse> guide(@RequestBody(required = false) GuideDtos.GuideRequest request) {
    if (request == null
        || ((request.docType() == null || request.docType().isBlank())
            && (request.noticeText() == null || request.noticeText().isBlank()))) {
      return ResponseEntity.badRequest().build();
    }
    if (gemini.isConfigured()) {
      try {
        return ResponseEntity.ok(gemini.guide(request));
      } catch (Exception e) {
        // Live failed — fall through to the demo guide, never fail the request.
      }
    }
    return ResponseEntity.ok(writer.guide(request));
  }
}
