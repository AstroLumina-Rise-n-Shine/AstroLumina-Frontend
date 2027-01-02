import { useCallback, useEffect, useRef, useState } from "react";
import { DodoPayments } from "dodopayments-checkout";
import { PAYMENT_API_URL, DODO_PAYMENTS_MODE } from "@/config";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DodoCheckoutProps {
  product: string;
  ticketCount?: number;
  eventId?: string;
  customerEmail?: string;
  onSuccess: (paymentId: string) => void;
  onError?: (err: Error) => void;
  onCancel?: () => void;
  className?: string;
}

type DodoEventHandler = (event: unknown) => void;

let dodoInitialized = false;
let activeEventHandler: DodoEventHandler | null = null;

function ensureDodoInitialized() {
  if (dodoInitialized) return;
  dodoInitialized = true;
  DodoPayments.Initialize({
    mode: DODO_PAYMENTS_MODE,
    displayType: "overlay",
    onEvent: (event) => activeEventHandler?.(event),
  });
}

function eventTypeOf(event: unknown): string {
  if (event && typeof event === "object" && "event_type" in event) {
    return String((event as { event_type: unknown }).event_type);
  }
  return "";
}

function extractPaymentId(event: unknown): string | null {
  try {
    const match = JSON.stringify(event).match(/pay_[A-Za-z0-9_-]+/);
    return match ? match[0] : null;
  } catch {
    return null;
  }
}

function extractUrl(event: unknown): string | null {
  try {
    const match = JSON.stringify(event).match(/https?:\/\/[^\s"'\\]+/);
    return match ? match[0] : null;
  } catch {
    return null;
  }
}

/**
 * Dodo Payments overlay checkout.
 * Creates a checkout session via PaymentAPI, opens the Dodo overlay with
 * manualRedirect enabled, and resolves with the Dodo payment_id — the page
 * never navigates away (intermediate redirects like 3DS are followed
 * manually).
 */
const DodoCheckout: React.FC<DodoCheckoutProps> = ({
  product,
  ticketCount,
  eventId,
  customerEmail,
  onSuccess,
  onError,
  onCancel,
  className,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const succeededRef = useRef(false);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
    onCancelRef.current = onCancel;
  }, [onSuccess, onError, onCancel]);

  const handleDodoEvent = useCallback((event: unknown) => {
    const type = eventTypeOf(event);
    const serialized = JSON.stringify(event);

    switch (type) {
      case "checkout.status": {
        const paymentId = extractPaymentId(event);
        if (paymentId && /succeeded|success|paid/i.test(serialized)) {
          succeededRef.current = true;
          onSuccessRef.current(paymentId);
        } else if (/failed|cancelled|declined|error/i.test(serialized)) {
          setCheckoutError("Plata nu a putut fi procesată. Te rugăm să încerci din nou.");
          onErrorRef.current?.(new Error("Payment failed"));
        }
        break;
      }
      case "checkout.redirect_requested":
      case "checkout.redirect": {
        const url = extractUrl(event);
        if (!url) break;
        const paymentId = url.match(/payment_id=(pay_[A-Za-z0-9_-]+)/)?.[1];
        if (paymentId) {
          succeededRef.current = true;
          onSuccessRef.current(paymentId);
        } else {
          // Intermediate redirect (3DS, bank page) — follow it manually.
          window.location.assign(url);
        }
        break;
      }
      case "checkout.closed": {
        if (!succeededRef.current) {
          onCancelRef.current?.();
        }
        break;
      }
      case "checkout.error": {
        setCheckoutError("A apărut o eroare în timpul plății. Te rugăm să încerci din nou.");
        onErrorRef.current?.(new Error("Checkout error"));
        break;
      }
      case "checkout.link_expired": {
        setCheckoutError("Sesiunea de plată a expirat. Te rugăm să începi din nou.");
        onErrorRef.current?.(new Error("Checkout session expired"));
        break;
      }
      default:
        break;
    }
  }, []);

  const handlePay = useCallback(async () => {
    setIsCreating(true);
    setCheckoutError(null);
    succeededRef.current = false;
    try {
      ensureDodoInitialized();
      activeEventHandler = handleDodoEvent;

      const returnUrl = `${window.location.origin}${window.location.pathname}`;
      const response = await fetch(`${PAYMENT_API_URL}/create-checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product,
          ...(ticketCount !== undefined ? { ticketCount } : {}),
          ...(eventId ? { eventId } : {}),
          ...(customerEmail ? { customerEmail } : {}),
          returnUrl,
          cancelUrl: returnUrl,
        }),
      });
      if (!response.ok) {
        throw new Error(`Failed to create checkout session: ${response.status}`);
      }
      const data = (await response.json()) as { checkoutUrl?: string };
      if (typeof data.checkoutUrl !== "string" || !data.checkoutUrl) {
        throw new Error("Checkout session response is missing checkoutUrl");
      }

      await DodoPayments.Checkout.open({
        checkoutUrl: data.checkoutUrl,
        options: { manualRedirect: true },
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Eroare la inițializarea plății";
      setCheckoutError(message);
      onErrorRef.current?.(err instanceof Error ? err : new Error(message));
    } finally {
      setIsCreating(false);
    }
  }, [product, ticketCount, eventId, customerEmail, handleDodoEvent]);

  return (
    <div className={cn("space-y-3", className)}>
      {checkoutError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-sm"
        >
          {checkoutError}
        </div>
      )}
      <button
        type="button"
        onClick={handlePay}
        disabled={isCreating}
        className={cn(
          "w-full px-6 py-3 font-semibold transition-all duration-300 rounded-xl",
          "bg-linear-to-r from-cosmic-600 to-cosmic-500 text-white",
          "hover:from-cosmic-500 hover:to-cosmic-400 shadow-glow-purple",
          isCreating && "opacity-60 cursor-not-allowed",
        )}
      >
        {isCreating ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Se încarcă plata...
          </span>
        ) : (
          "Continuă la plată"
        )}
      </button>
      <p className="text-xs text-center text-champagne-400/70">
        Plată securizată prin Dodo Payments
      </p>
    </div>
  );
};

export default DodoCheckout;
