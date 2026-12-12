import React, { useState } from "react";
import axios from "axios";
import {
  TwoPersonsBookingResponse,
  TwoPersonsConfirmationStepProps,
} from "@/types";
import { BOOKING_API_URL } from "@/config";

const ConfirmationStep: React.FC<TwoPersonsConfirmationStepProps> = ({
  firstPayload,
  secondPayload,
  firstMemberUserInfo,
  secondMemberUserInfo,
  contactInfo,
  bookingQuestions,
  selectedSlot,
  paymentIntentId,
  onBack,
  onComplete,
}) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingConfirmation, setBookingConfirmation] = useState<
    TwoPersonsBookingResponse["booking"] | null
  >(null);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ro-RO", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleConfirmBooking = async () => {
    setIsConfirming(true);

    try {
      setIsProcessing(true);
      setError(null);

      const metadata: Record<string, string> = {
        source: "astrolumina-website",
      };
      if (paymentIntentId.trim() !== "") {
        metadata.paymentIntentId = paymentIntentId;
      }

      const TwoPersonsBookingResponse =
        await axios.post<TwoPersonsBookingResponse>(
          `${BOOKING_API_URL}/api/bookings`,
          {
            sessionKey: "astrograma-relationala",
            start: selectedSlot.time,
            attendee: {
              name: firstMemberUserInfo.name,
              email: contactInfo.email,
              timeZone: "Europe/Bucharest",
              phoneNumber: contactInfo.phone,
              language: "ro",
            },
            metadata,
            bookingFieldsResponses: {
              attendeePhoneNumber: contactInfo.phone,
              first_member_data: `${firstPayload.day}/${firstPayload.month}/${firstPayload.year} 
                ${String(firstPayload.hour).padStart(2, "0")}:${String(firstPayload.minute).padStart(2, "0")} 
                ${firstMemberUserInfo.location}`,
              second_member_data: `${secondPayload.day}/${secondPayload.month}/${secondPayload.year} 
                ${String(secondPayload.hour).padStart(2, "0")}:${String(secondPayload.minute).padStart(2, "0")} 
                ${secondMemberUserInfo.location}`,
              notes: bookingQuestions.notes,
            },
          },
        );

      setBookingConfirmation(TwoPersonsBookingResponse.data.booking);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data as { error?: unknown } | undefined;
        const raw = data?.error;
        const message =
          typeof raw === "string"
            ? raw
            : raw != null && typeof raw === "object"
              ? JSON.stringify(raw)
              : "Nu am putut crea sesiunea. Te rog contactează suportul.";
        setError(message);
      } else {
        setError("A apărut o eroare neprevăzută. Te rog încearcă din nou.");
      }
    } finally {
      setIsConfirming(false);
      setIsProcessing(false);
    }
  };

  if (isProcessing || isConfirming) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-block">
              <div className="w-12 h-12 border-4 rounded-full animate-spin border-cosmic-600 border-t-cosmic-300"></div>
            </div>
            <p className="mt-4 text-[#dfd9ff]">Se crează sesiunea ta...</p>
            <p className="mt-2 text-sm text-champagne-400">
              Ne conectăm cu sistemul de programare
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="p-6 border rounded-xl bg-red-500/20 border-red-500/50">
          <h3 className="mb-2 font-semibold text-red-300">
            A apărut o problemă
          </h3>
          <p className="mb-4 text-sm text-red-200">{error}</p>
          <p className="text-xs text-red-300/80">
            Referință de caz: {paymentIntentId}
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={onBack}
            className="flex-1 px-6 py-3 transition-colors border cursor-pointer rounded-xl bg-white/5 text-[#dfd9ff] hover:bg-white/10 border-white/10"
          >
            Pasul anterior
          </button>
          <button
            onClick={() => {
              setError(null);
              handleConfirmBooking();
            }}
            className="flex-1 px-6 py-3 text-white transition-colors cursor-pointer rounded-xl bg-cosmic-600 hover:bg-cosmic-500"
          >
            Încearcă din nou
          </button>
        </div>
      </div>
    );
  }

  if (bookingConfirmation) {
    return (
      <div className="space-y-6">
        <div className="p-6 border rounded-xl bg-emerald-500/20 border-emerald-500/50">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-2xl text-emerald-400">✓</div>
            <h3 className="font-semibold text-emerald-300">
              Sesiune programată cu succes!
            </h3>
          </div>
          <p className="text-sm text-emerald-200/80">
            Confirmarea a fost trimisă pe adresa de email {contactInfo.email}
          </p>
        </div>

        <div className="p-6 space-y-4 border rounded-xl bg-white/5 border-white/10">
          <h3 className="font-semibold text-[#dfd9ff]">Detalii sesiune</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-champagne-400">
                Titlu
              </p>
              <p className="text-[#dfd9ff]">{bookingConfirmation.title}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-champagne-400">
                Cand?
              </p>
              <p className="text-[#dfd9ff]">
                {formatDate(bookingConfirmation.startTime)}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-champagne-400">
                Participant
              </p>
              <p className="text-[#dfd9ff]">
                {bookingConfirmation.attendees[0].name}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-champagne-400">
                Email
              </p>
              <p className="text-sm break-all text-[#dfd9ff]">
                {bookingConfirmation.attendees[0].email}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-champagne-400">
                Zonă orară
              </p>
              <p className="text-[#dfd9ff]">
                {bookingConfirmation.attendees[0].timeZone}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-champagne-400">
                Status
              </p>
              <p className="capitalize text-emerald-400">
                {bookingConfirmation.status}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <p className="mb-2 text-xs font-semibold uppercase text-champagne-400">
              Locația
            </p>
            <p className="font-mono text-xs break-all text-[#dfd9ff]">
              {bookingConfirmation.location}
            </p>
          </div>
        </div>

        <div className="p-6 space-y-4 border rounded-xl bg-cosmic-900/30 border-cosmic-700/30">
          <h3 className="font-semibold text-[#dfd9ff]">Ce urmează?</h3>
          <ul className="space-y-3">
            <li className="flex gap-3">
              <span className="font-bold text-champagne-400">1.</span>
              <span className="text-sm text-[#dfd9ff]">
                Vei primi o confirmare pe email cu link-ul Zoom și toate
                detaliile sesiunii
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-champagne-400">2.</span>
              <span className="text-sm text-[#dfd9ff]">
                În ziua sesiunii, conectează-te 10 minute mai devreme prin
                link-ul din email
              </span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-champagne-400">3.</span>
              <span className="text-sm text-[#dfd9ff]">
                După sesiune, vei primi o înregistrare dacă ai acordat
                consimțământul
              </span>
            </li>
          </ul>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            onClick={onComplete}
            className="flex-1 px-6 py-3 font-medium text-white transition-all duration-300 cursor-pointer bg-linear-to-r rounded-xl from-cosmic-600 to-cosmic-500 hover:from-cosmic-500 hover:to-cosmic-400 shadow-glow-purple"
          >
            Înapoi la pagina principală
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-4 text-lg font-semibold text-[#dfd9ff]">
          Confirmă datele
        </h3>
        <p className="mb-6 text-sm text-[#dfd9ff]">
          Verifică datele completate înainte de a confirma programarea sesiunii.
        </p>
      </div>

      <div className="p-4 space-y-4 border rounded-xl sm:p-6 bg-white/5 border-white/10">
        <h4 className="font-semibold text-[#dfd9ff]">Date personale</h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">Nume</p>
            <p className="text-sm wrap-break-word sm:text-base text-[#dfd9ff]">
              {firstMemberUserInfo.name}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">Email</p>
            <p className="text-sm break-all sm:text-base text-[#dfd9ff]">
              {contactInfo.email}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">Telefon</p>
            <p className="text-sm sm:text-base text-[#dfd9ff]">
              {contactInfo.phone}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 border rounded-xl sm:p-6 bg-white/5 border-white/10">
        <h4 className="font-semibold text-[#dfd9ff]">Date naștere membru 1</h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="sm:col-span-2">
            <p className="mb-1 text-xs uppercase text-champagne-400">Nume</p>
            <p className="text-sm wrap-break-word sm:text-base text-[#dfd9ff]">
              {firstMemberUserInfo.name}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">
              Data nașterii
            </p>
            <p className="text-sm sm:text-base text-[#dfd9ff]">
              {firstMemberUserInfo.birthDate.toLocaleDateString("ro-RO")}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">
              Ora nașterii
            </p>
            <p className="text-sm sm:text-base text-[#dfd9ff]">
              {firstMemberUserInfo.birthHour.toLocaleTimeString("ro-RO", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="mb-1 text-xs uppercase text-champagne-400">
              Locul nașterii
            </p>
            <p className="text-sm wrap-break-word sm:text-base text-[#dfd9ff]">
              {firstMemberUserInfo.location}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 border rounded-xl sm:p-6 bg-white/5 border-white/10">
        <h4 className="font-semibold text-[#dfd9ff]">Date naștere membru 2</h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="sm:col-span-2">
            <p className="mb-1 text-xs uppercase text-champagne-400">Nume</p>
            <p className="text-sm wrap-break-word sm:text-base text-[#dfd9ff]">
              {secondMemberUserInfo.name}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">
              Data nașterii
            </p>
            <p className="text-sm sm:text-base text-[#dfd9ff]">
              {secondMemberUserInfo.birthDate.toLocaleDateString("ro-RO")}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">
              Ora nașterii
            </p>
            <p className="text-sm sm:text-base text-[#dfd9ff]">
              {secondMemberUserInfo.birthHour.toLocaleTimeString("ro-RO", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="mb-1 text-xs uppercase text-champagne-400">
              Locul nașterii
            </p>
            <p className="text-sm wrap-break-word sm:text-base text-[#dfd9ff]">
              {secondMemberUserInfo.location}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 border rounded-xl sm:p-6 bg-white/5 border-white/10">
        <h4 className="font-semibold text-[#dfd9ff]">Motivul discuției</h4>
        <p className="text-sm text-[#dfd9ff]">{bookingQuestions.notes}</p>
      </div>

      <div className="p-4 space-y-4 border rounded-xl sm:p-6 bg-white/5 border-white/10">
        <h4 className="font-semibold text-[#dfd9ff]">Programare</h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">Data</p>
            <p className="text-sm sm:text-base text-[#dfd9ff]">
              {new Date(selectedSlot.time).toLocaleDateString("ro-RO", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs uppercase text-champagne-400">Ora</p>
            <p className="text-sm sm:text-base text-[#dfd9ff]">
              {new Date(selectedSlot.time).toLocaleTimeString("ro-RO", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          onClick={onBack}
          className="flex-1 px-6 py-3 transition-colors border cursor-pointer rounded-xl bg-white/5 text-[#dfd9ff] hover:bg-white/10 border-white/10"
        >
          Pasul anterior
        </button>
        <button
          onClick={handleConfirmBooking}
          className="flex-1 px-6 py-3 font-medium text-white transition-all duration-300 cursor-pointer bg-linear-to-r rounded-xl from-cosmic-600 to-cosmic-500 hover:from-cosmic-500 hover:to-cosmic-400 shadow-glow-purple"
        >
          Confirmă sesiunea
        </button>
      </div>
    </div>
  );
};

export default ConfirmationStep;
