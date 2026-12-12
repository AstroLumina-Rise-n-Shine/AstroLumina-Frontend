import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendSoareleStralucireaEmail } from "@/utils/email";

interface EmailStepProps {
  sunSign: string;
  onBack: () => void;
}

const EmailStep: React.FC<EmailStepProps> = ({ sunSign, onBack }) => {
  const navigate = useNavigate();
  const [customerEmail, setCustomerEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async () => {
    if (!customerEmail) {
      setError("Te rugăm să introduci un email valid.");
      return;
    }

    setIsSendingEmail(true);
    setError("");

    try {
      const result = await sendSoareleStralucireaEmail(customerEmail, sunSign);
      if (result.success) {
        setEmailSent(true);
      } else {
        setError("A apărut o eroare. Te rugăm să încerci din nou.");
      }
    } catch (err) {
      console.error("Error sending email:", err);
      setError("A apărut o eroare. Te rugăm să încerci din nou.");
    } finally {
      setIsSendingEmail(false);
    }
  };

  if (emailSent) {
    return (
      <div className="py-12 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-emerald-500/20">
          <span className="text-4xl text-emerald-400">✓</span>
        </div>
        <h2 className="mb-4 text-2xl font-bold text-white">
          Produsul ajunge la tine în câteva minute!
        </h2>
        <p className="mb-8 text-[#dfd9ff]/70">
          Verifică-ți inbox-ul (și spam-ul) - acolo vei găsi informațiile.
        </p>
        <button
          onClick={() => navigate("/produse")}
          className="px-6 py-3 transition-colors border cursor-pointer rounded-xl bg-[#0d0d26]/50 text-[#dfd9ff] hover:bg-white/10 border-champagne-500/15"
        >
          Înapoi la produse
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="p-6 border bg-linear-to-r rounded-xl from-velvet to-ink border-champagne-500/15">
        <p className="mb-2 text-center text-[#dfd9ff]/70">Zodia Soarelui tău</p>
        <h3 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-linear-to-r from-champagne-300 to-champagne-500">
          {sunSign}
        </h3>
      </div>

      <div>
        <label className="block mb-2 text-sm text-[#dfd9ff]/70" htmlFor="email">
          Email pentru trimitere informații
        </label>
        <input
          type="email"
          id="email"
          className="w-full p-3 border rounded-xl bg-[#0d0d26]/50 border-champagne-500/20 text-[#dfd9ff] placeholder-champagne-500 focus:outline-hidden focus:border-champagne-500 focus:ring-1 focus:ring-champagne-500"
          placeholder="email@exemplu.ro"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          required
        />
      </div>

      {error && (
        <div className="p-3 text-sm text-red-400 border rounded-xl bg-red-500/10 border-red-500/20">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleSend}
        disabled={isSendingEmail}
        className="flex items-center justify-center w-full px-6 py-3 font-semibold text-white transition-all duration-300 cursor-pointer bg-linear-to-r rounded-xl from-champagne-600 to-champagne-500 hover:from-champagne-500 hover:to-champagne-400 shadow-glow-gold text-[#070614] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSendingEmail ? (
          <>
            <svg
              className="w-4 h-4 mr-2 animate-spin"
              viewBox="0 0 16 16"
              fill="none"
            >
              <circle
                cx="8"
                cy="8"
                r="7"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="22"
                strokeDashoffset="0"
              />
            </svg>
            Se trimite...
          </>
        ) : (
          "Trimite-mi informațiile"
        )}
      </button>

      <button
        type="button"
        onClick={onBack}
        className="w-full px-6 py-3 font-semibold transition-colors border cursor-pointer rounded-xl bg-[#0d0d26]/50 text-[#dfd9ff] hover:bg-white/10 border-champagne-500/15"
      >
        Înapoi
      </button>
    </div>
  );
};

export default EmailStep;
