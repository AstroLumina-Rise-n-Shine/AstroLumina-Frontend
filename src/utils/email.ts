import { BOOKING_API_URL } from "@/config";

export async function sendGhidulSaturnEmail(to: string, paymentOrderId: string) {
  try {
    const response = await fetch(
      `${BOOKING_API_URL}/send-email-with-attachments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          product: "ghid-saturn-in-berbec",
          paymentOrderId,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Email API error:", data);
      return { success: false, error: data };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error };
  }
}

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function sendContactEmail(payload: ContactEmailPayload) {
  try {
    const response = await fetch(`${BOOKING_API_URL}/send-contact-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Contact email API error:", data);
      return {
        success: false,
        error: data?.error || "Trimiterea mesajului a eșuat.",
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send contact email:", error);
    return { success: false, error };
  }
}

export async function sendSoareleStralucireaEmail(to: string, sunSign: string) {
  try {
    const response = await fetch(
      `${BOOKING_API_URL}/send-email-with-attachments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to,
          product: "soarele-stralucirea-ta",
          sunSign,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Email API error:", data);
      return { success: false, error: data };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error };
  }
}
