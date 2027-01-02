import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "staging", "production"]),

  FRONTEND_SERVER_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "FRONTEND_SERVER_PORT is required"),

  FRONTEND_SENTRY_DSN: z.string().min(1, "FRONTEND_SENTRY_DSN is required"),
  // Set by the image build (baked as ENV) so events carry the same
  // release identifier the CI job uploads source maps under.
  SENTRY_RELEASE: z.string().optional(),

  // Dodo Payments checkout mode — "test" uses test.dodopayments.com sessions,
  // "live" uses live.dodopayments.com. The API key stays server-side.
  DODO_PAYMENTS_MODE: z.enum(["test", "live"]).default("test"),
  R2_BASE_URL: z.string().min(1, "R2_BASE_URL is required"),

  ASTROLOGY_API_SERVER_DC_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "ASTROLOGY_API_SERVER_DC_PORT is required"),
  ASTROLOGY_API_SERVER_DC_DNS: z
    .string()
    .min(1, "ASTROLOGY_API_SERVER_DC_DNS is required"),
  ASTROLOGY_API_SERVER_K8S_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "ASTROLOGY_API_SERVER_K8S_PORT is required"),
  ASTROLOGY_API_SERVER_K8S_DNS: z
    .string()
    .min(1, "ASTROLOGY_API_SERVER_K8S_DNS is required"),

  BOOKING_API_SERVER_DC_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "BOOKING_API_SERVER_DC_PORT is required"),
  BOOKING_API_SERVER_DC_DNS: z
    .string()
    .min(1, "BOOKING_API_SERVER_DC_DNS is required"),
  BOOKING_API_SERVER_K8S_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "BOOKING_API_SERVER_K8S_PORT is required"),
  BOOKING_API_SERVER_K8S_DNS: z
    .string()
    .min(1, "BOOKING_API_SERVER_K8S_DNS is required"),

  PAYMENT_API_SERVER_DC_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "PAYMENT_API_SERVER_DC_PORT is required"),
  PAYMENT_API_SERVER_DC_DNS: z
    .string()
    .min(1, "PAYMENT_API_SERVER_DC_DNS is required"),
  PAYMENT_API_SERVER_K8S_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "PAYMENT_API_SERVER_K8S_PORT is required"),
  PAYMENT_API_SERVER_K8S_DNS: z
    .string()
    .min(1, "PAYMENT_API_SERVER_K8S_DNS is required"),

  FRONTEND_SERVER_DC_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "FRONTEND_SERVER_DC_PORT is required"),
  FRONTEND_SERVER_DC_DNS: z
    .string()
    .min(1, "FRONTEND_SERVER_DC_DNS is required"),
  FRONTEND_SERVER_K8S_PORT: z.coerce
    .number()
    .int()
    .positive()
    .min(1, "FRONTEND_SERVER_K8S_PORT is required"),
  FRONTEND_SERVER_K8S_DNS: z
    .string()
    .min(1, "FRONTEND_SERVER_K8S_DNS is required"),

  ASTROLOGY_API_URL: z.string().min(1, "ASTROLOGY_API_URL is required"),
  PAYMENT_API_URL: z.string().min(1, "PAYMENT_API_URL is required"),
  BOOKING_API_URL: z.string().min(1, "BOOKING_API_URL is required"),
});

type EnvConfig = z.infer<typeof envSchema>;

declare global {
  interface Window {
    ENV?: z.infer<typeof envSchema>;
  }
}

export async function initSentry(
  dsn: string | undefined,
  environment: string,
  release?: string,
) {
  if (!dsn) {
    return;
  }
  const Sentry = await import("@sentry/react");
  Sentry.init({
    dsn,
    environment,
    release: release || undefined,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        // Full session replay for Sentry (free tier: 5k/month)
        maskAllText: false,
        blockAllMedia: false,
        maskAllInputs: false,
      }),
    ],
    tracesSampleRate: environment === "production" ? 0.1 : 1.0,
    profilesSampleRate: environment === "production" ? 0.1 : 1.0,
    // Session Replay - Sentry free tier: 5k sessions/month
    replaysSessionSampleRate: environment === "production" ? 0.05 : 0.1,
    replaysOnErrorSampleRate: 1.0,
    beforeSend(event) {
      // Don't send events in development
      if (environment === "development") return null;
      return event;
    },
  });

  // Auto-identify user from localStorage if authenticated
  if (typeof window !== "undefined") {
    try {
      const userData = localStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        Sentry.setUser({
          id: user.id,
          email: user.email,
          username: user.name,
          plan: user.plan,
          role: user.role,
        });
      }
    } catch {
      // Ignore parsing errors
    }
  }
}

function parseAndValidateEnv(): EnvConfig {
  const rawEnv = (typeof window !== "undefined" && window.ENV) || {};

  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const errors = result.error.issues.map((i) => i.message).join(", ");
    const fatalError = `[ENV ERROR] ${errors}`;
    console.error(fatalError);
    throw new Error(fatalError);
  }

  const data = result.data;
  return data;
}

export const env = parseAndValidateEnv();

export const NODE_ENV = env.NODE_ENV;

export const FRONTEND_SERVER_PORT = env.FRONTEND_SERVER_PORT;
export const ASTROLOGY_API_SERVER_DC_PORT = env.ASTROLOGY_API_SERVER_DC_PORT;
export const ASTROLOGY_API_SERVER_DC_DNS = env.ASTROLOGY_API_SERVER_DC_DNS;
export const ASTROLOGY_API_SERVER_K8S_PORT = env.ASTROLOGY_API_SERVER_K8S_PORT;
export const ASTROLOGY_API_SERVER_K8S_DNS = env.ASTROLOGY_API_SERVER_K8S_DNS;
export const BOOKING_API_SERVER_DC_PORT = env.BOOKING_API_SERVER_DC_PORT;
export const BOOKING_API_SERVER_DC_DNS = env.BOOKING_API_SERVER_DC_DNS;
export const BOOKING_API_SERVER_K8S_PORT = env.BOOKING_API_SERVER_K8S_PORT;
export const BOOKING_API_SERVER_K8S_DNS = env.BOOKING_API_SERVER_K8S_DNS;
export const PAYMENT_API_SERVER_DC_PORT = env.PAYMENT_API_SERVER_DC_PORT;
export const PAYMENT_API_SERVER_DC_DNS = env.PAYMENT_API_SERVER_DC_DNS;
export const PAYMENT_API_SERVER_K8S_PORT = env.PAYMENT_API_SERVER_K8S_PORT;
export const PAYMENT_API_SERVER_K8S_DNS = env.PAYMENT_API_SERVER_K8S_DNS;
export const FRONTEND_SERVER_DC_PORT = env.FRONTEND_SERVER_DC_PORT;
export const FRONTEND_SERVER_DC_DNS = env.FRONTEND_SERVER_DC_DNS;
export const FRONTEND_SERVER_K8S_PORT = env.FRONTEND_SERVER_K8S_PORT;
export const FRONTEND_SERVER_K8S_DNS = env.FRONTEND_SERVER_K8S_DNS;

export const FRONTEND_SENTRY_DSN = env.FRONTEND_SENTRY_DSN;

export const ASTROLOGY_API_URL = env.ASTROLOGY_API_URL;
export const PAYMENT_API_URL = env.PAYMENT_API_URL;
export const BOOKING_API_URL = env.BOOKING_API_URL;

export const DODO_PAYMENTS_MODE = env.DODO_PAYMENTS_MODE;
export const R2_BASE_URL = env.R2_BASE_URL;
