package com.aryanmouli.renewradar;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Calls Google Gemini (gemini-3.5-flash-lite) through the OpenAI-compatible
 * endpoint, asking for one plain language renewal guide as strict JSON.
 * The API key comes from the GEMINI_API_KEY environment variable only —
 * it never appears in code, the repo, or the app. When no key is set, or
 * the call fails, the caller falls back to the rule-based demo guide
 * instead of failing the request. General information only: the prompt
 * requires a note to confirm details with the issuing authority.
 */
@Service
public class GeminiClient implements AiGuide {

  private static final String SYSTEM_PROMPT =
      "You are a plain language renewal guide writer. Reply with ONLY a JSON object, no markdown "
          + "fences, no extra text, with exactly these fields: summary (string), steps (array of "
          + "short plain strings), documentsNeeded (array of strings), timeline (string), feesNote "
          + "(string). Use ONLY the details given: the document type, its name, the days left, and "
          + "any renewal notice text. Be clear and calm, never alarming. Give general information "
          + "only, never invent an exact fee, deadline or law, and tell the reader to confirm the "
          + "details with the issuing authority.";

  private final String apiKey;
  private final String model;
  private final String baseUrl;
  private final HttpClient http;
  private final ObjectMapper mapper;

  @Autowired
  public GeminiClient(
      @Value("${renewradar.gemini.api-key:}") String apiKey,
      @Value("${renewradar.gemini.model:gemini-3.5-flash-lite}") String model,
      @Value("${renewradar.gemini.base-url:https://generativelanguage.googleapis.com/v1beta/openai/}")
          String baseUrl) {
    this(apiKey, model, baseUrl, HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build(),
        new ObjectMapper());
  }

  GeminiClient(String apiKey, String model, String baseUrl, HttpClient http, ObjectMapper mapper) {
    this.apiKey = apiKey == null ? "" : apiKey.trim();
    this.model = model;
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
    this.http = http;
    this.mapper = mapper;
  }

  public boolean isConfigured() {
    return !apiKey.isBlank();
  }

  @Override
  public GuideDtos.GuideResponse guide(GuideDtos.GuideRequest req) throws Exception {
    if (!isConfigured()) {
      throw new IllegalStateException("GEMINI_API_KEY is not set");
    }
    String userText = "Document type: " + req.docType() + "\n"
        + "Document name: " + (req.docName() == null ? "" : req.docName()) + "\n"
        + "Days left before expiry: " + (req.daysLeft() == null ? "unknown" : req.daysLeft()) + "\n"
        + "Renewal notice text: " + (req.noticeText() == null ? "" : req.noticeText()) + "\n";
    String body = mapper.writeValueAsString(new ChatRequest(
        model,
        List.of(new ChatMessage("system", SYSTEM_PROMPT), new ChatMessage("user", userText)),
        0.3));
    HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create(baseUrl + "chat/completions"))
        .header("Content-Type", "application/json")
        .header("Authorization", "Bearer " + apiKey)
        .timeout(Duration.ofSeconds(30))
        .POST(HttpRequest.BodyPublishers.ofString(body))
        .build();
    HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
    if (response.statusCode() < 200 || response.statusCode() >= 300) {
      throw new IllegalStateException("Gemini returned HTTP " + response.statusCode());
    }
    JsonNode root = mapper.readTree(response.body());
    JsonNode content = root.path("choices").path(0).path("message").path("content");
    if (!content.isTextual()) {
      throw new IllegalStateException("Gemini returned no text content");
    }
    String json = content.asText().trim();
    if (json.startsWith("```")) {
      json = json.replaceFirst("(?s)^```(?:json)?\\s*", "").replaceFirst("(?s)\\s*```$", "");
    }
    JsonNode data = mapper.readTree(json);
    String summary = data.path("summary").asText("");
    if (summary.isBlank()) {
      throw new IllegalStateException("Gemini returned an empty summary");
    }
    return new GuideDtos.GuideResponse(
        summary, texts(data.path("steps")), texts(data.path("documentsNeeded")),
        data.path("timeline").asText(""), data.path("feesNote").asText(""), "live");
  }

  private static List<String> texts(JsonNode node) {
    List<String> out = new ArrayList<>();
    if (node.isArray()) {
      node.forEach(n -> { if (n.isTextual()) out.add(n.asText()); });
    }
    return out;
  }

  private record ChatRequest(String model, List<ChatMessage> messages, double temperature) {}

  private record ChatMessage(String role, String content) {}
}
