import { useState, useEffect } from "react";
import { LunarDataResponse } from "@/types";
import Navbar from "@/components/navbar/Navbar";
import LunarDataForm from "@/pages/services/moon-phase-calculator/LunarDataForm";
import LunarResultsDisplay from "@/pages/services/moon-phase-calculator/LunarResultsDisplay";
import { useLoading } from "@/hooks/useLoading";
import { calculateLunarPhasePosition } from "@/utils/astrologicalCalculations";
import { getRomanianCityCoordinates } from "@/data";

type SelectionMode = "none" | "specific-date" | "current-date";

const MoonPhaseCalculatorPage = () => {
  const [result, setResult] = useState<LunarDataResponse | null>(null);
  const [userInfo, setUserInfo] = useState<{ location: string } | null>(null);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>("none");
  const { startLoading, stopLoading } = useLoading();
  const [isFormMounted, setIsFormMounted] = useState(false);

  useEffect(() => {
    startLoading();
    const timer = setTimeout(() => {
      stopLoading();
      setIsFormMounted(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [startLoading, stopLoading]);

  const handleCurrentDate = async () => {
    setSelectionMode("current-date");
    setResult(null);
    setUserInfo(null);

    startLoading();
    try {
      const now = new Date();
      const defaultCoords = getRomanianCityCoordinates("B", "București");

      const payload = {
        longitude: defaultCoords?.lng || 26.1025,
        latitude: defaultCoords?.lat || 44.4268,
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate(),
        hour: now.getHours(),
        minute: now.getMinutes(),
      };

      const lunarResult = await calculateLunarPhasePosition("ro", payload);
      setResult(lunarResult);
      setUserInfo({
        location: "București, România",
      });
    } catch (error) {
      console.error("Error calculating current lunar phase:", error);
    } finally {
      stopLoading();
    }
  };

  const renderContent = () => {
    if (!isFormMounted) return null;

    if (result && userInfo) {
      return <LunarResultsDisplay result={result} userInfo={userInfo} />;
    }

    if (selectionMode === "none") {
      return (
        <div className="space-y-5">
          <p className="mb-8 text-lg text-center text-[#dfd9ff]/70">
            Alegeți modalitatea de calcul a fazei Lunare
          </p>
          <button
            type="button"
            className="flex items-center justify-center w-full gap-3 px-8 py-5 font-semibold text-white bg-linear-to-r rounded-xl from-champagne-600 via-champagne-500 to-champagne-600 hover:from-champagne-500 hover:to-champagne-500 shadow-glow-gold text-[#070614]"
            onClick={() => setSelectionMode("specific-date")}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>Alege o dată specifică</span>
          </button>
          <button
            type="button"
            className="flex items-center justify-center w-full gap-3 px-8 py-5 font-semibold text-white bg-linear-to-r rounded-xl from-champagne-600 via-champagne-500 to-champagne-600 hover:from-champagne-500 hover:to-champagne-500 shadow-glow-gold text-[#070614]"
            onClick={handleCurrentDate}
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
              />
            </svg>
            <span>Vezi Luna acum</span>
          </button>
        </div>
      );
    }

    return <LunarDataForm setResult={setResult} setUserInfo={setUserInfo} />;
  };

  return (
    <div className="min-h-screen text-white bg-[#070614]">
      <Navbar isScrolled={true} />

      <div className="relative pt-24 pb-16">
        <div className="cosmic-orb cosmic-orb-purple w-[400px] h-[400px] top-0 right-0 opacity-20"></div>

        <div className="container relative z-10 px-6 mx-auto">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 text-center">
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-linear-to-r font-display from-champagne-300 to-champagne-500">
                Calculatorul Fazei Lunare
              </h1>
              <p className="max-w-2xl mx-auto mt-4 text-[#dfd9ff]">
                Descoperă influența fazelor Lunare asupra vieții tale și profită
                de energia fiecărei Luni
              </p>
            </div>

            <div className="overflow-hidden celestial-card">
              <div className="flex flex-col md:flex-row">
                {/* Left Panel */}
                <div className="flex flex-col justify-center p-10 bg-linear-to-br to-transparent from-cosmic-900/40 via-cosmic-800/20 md:w-1/2">
                  <h2 className="mb-6 text-3xl font-bold text-white font-display">
                    Calculatorul Fazelor Lunare
                  </h2>
                  <div className="space-y-4 leading-relaxed text-[#dfd9ff]/80">
                    <p>
                      Descoperă faza Lunii pentru orice dată și locație sau vezi
                      cum arată Luna în acest moment. Acest astru are o
                      influență profundă asupra energiei noastre și a ritmurilor
                      naturale.
                    </p>
                    <p>Ce vei primi:</p>
                    <ul className="space-y-1 list-disc list-inside">
                      <li>Faza curentă a Lunii cu reprezentare vizuală</li>
                      <li>Semnul zodiacal al Lunii și Soarelui</li>
                      <li>Orele de răsărit și apus pentru locația ta</li>
                      <li>Următoarele faze importante ale Lunii</li>
                    </ul>
                    <p>
                      Informațiile despre fazele Lunare te pot ajuta să îți
                      planifici activitățile în funcție de energia ciclurilor
                      cosmice.
                    </p>
                  </div>
                </div>

                {/* Right Panel */}
                <div className="w-full p-10 md:w-1/2">{renderContent()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoonPhaseCalculatorPage;
