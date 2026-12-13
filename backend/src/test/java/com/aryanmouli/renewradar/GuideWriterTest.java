package com.aryanmouli.renewradar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class GuideWriterTest {
  private final GuideWriter writer = new GuideWriter();

  private static GuideDtos.GuideRequest req(String type, String notice, Integer days) {
    return new GuideDtos.GuideRequest(type, "", notice, days);
  }

  @Test
  void passportGuideHasPhotoStepAndDocuments() {
    GuideDtos.GuideResponse r = writer.guide(req("Passport", "", 214));
    assertEquals("demo", r.source());
    assertTrue(r.steps().stream().anyMatch(s -> s.contains("passport photo")));
    assertTrue(r.documentsNeeded().contains("Current passport"));
    assertTrue(r.summary().contains("passport"));
  }

  @Test
  void drivingLicenceGuideMentionsVisionTest() {
    GuideDtos.GuideResponse r = writer.guide(req("Driving licence", "", 38));
    assertTrue(r.steps().stream().anyMatch(s -> s.contains("vision test")));
    assertTrue(r.documentsNeeded().contains("Current driving licence"));
  }

  @Test
  void carRegistrationGuideMentionsInspection() {
    GuideDtos.GuideResponse r = writer.guide(req("Car registration", "", 9));
    assertTrue(r.steps().stream().anyMatch(s -> s.contains("inspection")));
    assertTrue(r.feesNote().contains("penalty"));
  }

  @Test
  void insuranceGuideMentionsCoverageGap() {
    GuideDtos.GuideResponse r = writer.guide(req("Insurance", "", -4));
    assertTrue(r.steps().stream().anyMatch(s -> s.contains("coverage")));
    assertTrue(r.summary().contains("expired 4 days ago"));
  }

  @Test
  void permitGuideMentionsRenewalWindow() {
    GuideDtos.GuideResponse r = writer.guide(req("Permit", "", 90));
    assertTrue(r.steps().stream().anyMatch(s -> s.contains("renewal window")));
  }

  @Test
  void membershipGuideIsInstantTimeline() {
    GuideDtos.GuideResponse r = writer.guide(req("Membership", "", 96));
    assertTrue(r.timeline().contains("instant"));
  }

  @Test
  void warrantyGuideMentionsSerialNumber() {
    GuideDtos.GuideResponse r = writer.guide(req("Warranty", "", 30));
    assertTrue(r.documentsNeeded().contains("Product serial number"));
  }

  @Test
  void professionalLicenceGuideMentionsContinuingEducation() {
    GuideDtos.GuideResponse r = writer.guide(req("Professional licence", "", 320));
    assertTrue(r.steps().stream().anyMatch(s -> s.contains("continuing education")));
  }

  @Test
  void unknownTypeFallsBackToGenericGuide() {
    GuideDtos.GuideResponse r = writer.guide(req("Spaceship permit", "", 45));
    assertEquals("demo", r.source());
    assertTrue(r.steps().stream().anyMatch(s -> s.contains("issuing authority")));
    assertFalse(r.steps().isEmpty());
  }

  @Test
  void expiredUrgencyLine() {
    assertTrue(GuideWriter.urgencyLine(-1).contains("expired 1 day ago"));
    assertTrue(GuideWriter.urgencyLine(-4).contains("expired 4 days ago"));
  }

  @Test
  void expiresTodayUrgencyLine() {
    assertTrue(GuideWriter.urgencyLine(0).contains("expires today"));
  }

  @Test
  void urgentThresholdAt14Days() {
    assertTrue(GuideWriter.urgencyLine(14).contains("Only 14 days are left"));
    assertTrue(GuideWriter.urgencyLine(1).contains("Only 1 day is left"));
  }

  @Test
  void renewSoonWindow15To60Days() {
    assertTrue(GuideWriter.urgencyLine(15).contains("good window"));
    assertTrue(GuideWriter.urgencyLine(60).contains("good window"));
  }

  @Test
  void safeWindowAbove60Days() {
    assertTrue(GuideWriter.urgencyLine(61).contains("no rush"));
    assertTrue(GuideWriter.urgencyLine(320).contains("320 days left"));
  }

  @Test
  void nullDaysLeftAsksToCheckDocument() {
    assertTrue(GuideWriter.urgencyLine(null).contains("Check the expiry date"));
  }

  @Test
  void noticeTextAddsCrossCheckNote() {
    GuideDtos.GuideResponse r = writer.guide(req("Passport", "Your passport expires soon.", 100));
    assertTrue(r.summary().contains("cross check them against the notice"));
  }

  @Test
  void blankTypeStillAnswersAsOther() {
    GuideDtos.GuideResponse r = writer.guide(req("  ", "", 10));
    assertEquals("demo", r.source());
    assertTrue(r.summary().contains("other"));
  }
}
