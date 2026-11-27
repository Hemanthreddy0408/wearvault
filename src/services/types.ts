export interface SendResult {
  status: "SENT" | "FAILED" | "SKIPPED";
  /** Provider response summary stored in NotificationLog. Never include secrets. */
  response: string;
  /** Only meaningful for FAILED: true when trying again could succeed (network, 429, 5xx). */
  retryable?: boolean;
}
