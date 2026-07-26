export const AnalyticsEvents = {
  FIRST_MESSAGE: "first_message",
  SEARCH_COMPLETED: "search_completed",
  RECOMMENDATION_SHOWN: "recommendation_shown",
  BUY_BUTTON_CLICKED: "buy_button_clicked",
  RECOMMENDATION_FEEDBACK: "recommendation_feedback",
} as const;

export type AnalyticsEventName = (typeof AnalyticsEvents)[keyof typeof AnalyticsEvents];

export type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>;
