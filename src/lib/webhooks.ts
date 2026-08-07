export interface WebhookPayload {
  event: "submission.completed" | "submission.updated";
  submissionId: string;
  portalTitle: string;
  clientName: string;
  clientEmail: string;
  submittedAt: string;
  workspace: {
    name: string;
    slug: string;
  };
  values: Record<string, any>;
  files: Array<{
    filename: string;
    mimeType: string;
    sizeBytes: number;
    sha256Hash: string;
    sanitized: boolean;
    metadata?: any;
  }>;
}

export async function dispatchSubmissionWebhook(
  webhookUrl: string,
  payload: WebhookPayload
): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "OnboardFlow-Webhook-Engine/1.0",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return {
        success: false,
        statusCode: res.status,
        error: `Webhook destination returned HTTP ${res.status}: ${res.statusText}`,
      };
    }

    return { success: true, statusCode: res.status };
  } catch (err: any) {
    console.error("Webhook dispatch error:", err);
    return {
      success: false,
      error: err.message || "Failed to reach target webhook URL.",
    };
  }
}
