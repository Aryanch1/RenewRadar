package com.aryanmouli.renewradar;

/** Builds one plain language renewal guide for a document. */
public interface AiGuide {
  GuideDtos.GuideResponse guide(GuideDtos.GuideRequest request) throws Exception;
}
