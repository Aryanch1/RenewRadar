package com.aryanmouli.renewradar;

import java.util.List;

/** Request/response shapes for the RenewRadar renewal guide service. */
public final class GuideDtos {
  private GuideDtos() {}

  public record GuideRequest(String docType, String docName, String noticeText, Integer daysLeft) {}

  public record GuideResponse(
      String summary, List<String> steps, List<String> documentsNeeded,
      String timeline, String feesNote, String source) {}
}
