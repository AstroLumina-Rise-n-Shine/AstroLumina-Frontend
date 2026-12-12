import { useState } from "react";
import Select, { type StylesConfig } from "react-select";
import { Country, loadCities, loadStates } from "@/utils/location-data";
import DateInput from "@/components/ui/DateInput";
import TimeInput from "@/components/ui/TimeInput";
import {
  LocationCoordinates,
  LunarDataPayload,
  LunarDataResponse,
  SelectOption,
} from "@/types";
import { calculateLunarPhasePosition } from "@/utils/astrologicalCalculations";
import {
  ROMANIAN_COUNTIES,
  getRomanianCountyName,
  getRomanianCities,
  getRomanianCityCoordinates,
  COUNTRY_NAMES_RO,
} from "@/data";

interface LunarDataFormProps {
  setResult: React.Dispatch<React.SetStateAction<LunarDataResponse | null>>;
  setUserInfo: React.Dispatch<
    React.SetStateAction<{
      location: string;
    } | null>
  >;
}

const LunarDataForm: React.FC<LunarDataFormProps> = ({
  setResult,
  setUserInfo,
}) => {
  // Static reference data (countries + Romanian counties, Romania
  // preselected) is computed synchronously for the initial state — no
  // effect needed.
  const getInitialData = () => {
    const placeholder: SelectOption = { value: "", label: "Selectează..." };
    const fallback = {
      formState: {
        birthDate: null as Date | null,
        birthHour: null as Date | null,
        birthCountry: "",
        birthCounty: "",
        birthCity: "",
        coordinates: null as LocationCoordinates | null,
        isCalculating: false,
      },
      options: {
        countryOptions: [placeholder],
        stateOptions: [placeholder],
        cityOptions: [placeholder],
      },
    };
    try {
      const countries = Country.getAllCountries().map((country) => ({
        value: country.isoCode,
        label: COUNTRY_NAMES_RO[country.isoCode] || country.name,
      }));
      fallback.options.countryOptions = [placeholder, ...countries];

      const romania = countries.find((c) => c.value === "RO");
      if (romania) {
        fallback.formState.birthCountry = romania.value;
        const romaniaCounties = Object.entries(ROMANIAN_COUNTIES).map(
          ([code, [name]]) => ({
            value: code,
            label: name,
          }),
        );
        fallback.options.stateOptions = [placeholder, ...romaniaCounties];
      }
      return fallback;
    } catch (error) {
      console.error("Error initializing countries:", error);
      return fallback;
    }
  };

  const [initialData] = useState(getInitialData);
  const [formState, setFormState] = useState(initialData.formState);
  const [options, setOptions] = useState(initialData.options);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatStateName = (stateName: string) => {
    if (!stateName) return "";
    return stateName.replace(
      / County$| State$| Municipality$| Province$| Region$| District$| Voivodeship$| Oblast$| Quarter$| Governorate$/,
      "",
    );
  };

  type FormState = typeof formState;

  const handleFormChange = <K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleCountryChange = async (option: SelectOption | null) => {
    const countryCode = option?.value || "";

    setFormState((prev) => ({
      ...prev,
      birthCountry: countryCode,
      birthCounty: "",
      birthCity: "",
      coordinates: null,
    }));

    if (!countryCode) {
      setOptions((prev) => ({
        ...prev,
        stateOptions: [{ value: "", label: "Selectează..." }],
        cityOptions: [{ value: "", label: "Selectează..." }],
      }));
      return;
    }

    if (countryCode === "RO") {
      const romaniaCounties = Object.entries(ROMANIAN_COUNTIES).map(
        ([code, [name]]) => ({
          value: code,
          label: name,
        }),
      );

      setOptions((prev) => ({
        ...prev,
        stateOptions: [
          { value: "", label: "Selectează..." },
          ...romaniaCounties,
        ],
        cityOptions: [{ value: "", label: "Selectează..." }],
      }));
      return;
    }

    try {
      const { getStatesOfCountry } = await loadStates();
      const states = getStatesOfCountry(countryCode).map((state) => ({
        value: state.isoCode,
        label: formatStateName(state.name),
      }));

      setOptions((prev) => ({
        ...prev,
        stateOptions: [{ value: "", label: "Selectează..." }, ...states],
        cityOptions: [{ value: "", label: "Selectează..." }],
      }));
    } catch (error) {
      console.error("Error loading states:", error);
    }
  };

  const handleCountyChange = async (option: SelectOption | null) => {
    const countyCode = option?.value || "";
    const { birthCountry } = formState;

    setFormState((prev) => ({
      ...prev,
      birthCounty: countyCode,
      birthCity: "",
      coordinates: null,
    }));

    if (!countyCode || !birthCountry) {
      setOptions((prev) => ({
        ...prev,
        cityOptions: [{ value: "", label: "Selectează..." }],
      }));
      return;
    }

    if (birthCountry === "RO" && ROMANIAN_COUNTIES[countyCode]) {
      const cities = getRomanianCities(countyCode).map((city) => ({
        value: city.name,
        label: city.name,
      }));

      setOptions((prev) => ({
        ...prev,
        cityOptions: [{ value: "", label: "Selectează..." }, ...cities],
      }));
      return;
    }

    try {
      const { getCitiesOfState } = await loadCities();
      const cities = getCitiesOfState(birthCountry, countyCode).map(
        (city) => ({
          value: city.name,
          label: city.name,
        }),
      );

      setOptions((prev) => ({
        ...prev,
        cityOptions: [{ value: "", label: "Selectează..." }, ...cities],
      }));
    } catch (error) {
      console.error("Error loading cities:", error);
    }
  };

  const handleCityChange = async (option: SelectOption | null) => {
    const cityName = option?.value || "";
    const { birthCountry, birthCounty } = formState;

    setFormState((prev) => ({
      ...prev,
      birthCity: cityName,
      coordinates: null,
    }));

    if (!cityName || !birthCountry || !birthCounty) {
      return;
    }

    try {
      if (birthCountry === "RO" && ROMANIAN_COUNTIES[birthCounty]) {
        const coords = getRomanianCityCoordinates(birthCounty, cityName);
        if (coords) {
          setFormState((prev) => ({
            ...prev,
            coordinates: coords,
          }));
        }
        return;
      }

      const { getCitiesOfState } = await loadCities();
      const cityData = getCitiesOfState(birthCountry, birthCounty).find(
        (city) => city.name === cityName,
      );

      if (cityData && cityData.latitude && cityData.longitude) {
        setFormState((prev) => ({
          ...prev,
          coordinates: {
            lat: Number(cityData.latitude),
            lng: Number(cityData.longitude),
          },
        }));
      }
    } catch (error) {
      console.error("Error setting coordinates:", error);
    }
  };

  const validateInputs = () => {
    const newErrors: Record<string, string> = {};

    if (!formState.birthDate) newErrors.birthDate = "Data este obligatorie";
    if (!formState.birthHour) newErrors.birthHour = "Ora este obligatorie";
    if (!formState.birthCountry)
      newErrors.birthCountry = "Țara este obligatorie";
    if (!formState.birthCounty)
      newErrors.birthCounty = "Județul/Regiunea este obligatoriu";
    if (!formState.birthCity) newErrors.birthCity = "Orașul este obligatoriu";

    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;
    return isValid;
  };

  const handleCalculateLunarPhase = async () => {
    const isValid = validateInputs();
    if (!isValid) {
      return;
    }

    setFormState((prev) => ({ ...prev, isCalculating: true }));

    try {
      const {
        birthDate,
        birthHour,
        coordinates,
        birthCountry,
        birthCounty,
        birthCity,
      } = formState;

      if (!birthDate || !birthHour || !coordinates) {
        throw new Error("Missing required data for calculation");
      }

      const payload: LunarDataPayload = {
        longitude: coordinates.lng,
        latitude: coordinates.lat,
        year: birthDate.getFullYear(),
        month: birthDate.getMonth() + 1,
        day: birthDate.getDate(),
        hour: birthHour.getHours(),
        minute: birthHour.getMinutes(),
      };

      const country =
        Country.getCountryByCode(birthCountry)?.name || birthCountry;

      let stateName = birthCounty;
      let cityName = birthCity;

      if (birthCountry === "RO" && ROMANIAN_COUNTIES[birthCounty]) {
        stateName = getRomanianCountyName(birthCounty);
      } else {
        const { getStateByCodeAndCountry } = await loadStates();
        const { getCitiesOfState } = await loadCities();
        stateName =
          getStateByCodeAndCountry(birthCounty, birthCountry)?.name ||
          birthCounty;
        const cities = getCitiesOfState(birthCountry, birthCounty);
        cityName = cities.find((c) => c.name === birthCity)?.name || birthCity;
      }

      const result = await calculateLunarPhasePosition("ro", payload);

      setResult(result);
      setUserInfo({
        location: `${cityName}, ${formatStateName(stateName)}, ${country}`,
      });
    } catch (error) {
      console.error("Error calculating lunar phase:", error);
      setErrors((prev) => ({
        ...prev,
        calculation: "Calcularea fazei lunare a eșuat. Încercați din nou.",
      }));
    } finally {
      setFormState((prev) => ({ ...prev, isCalculating: false }));
    }
  };

  const selectStyles: StylesConfig<SelectOption> = {
    control: (base) => ({
      ...base,
      backgroundColor: "rgba(255,255,255,0.05)",
      borderColor: "rgba(255,255,255,0.15)",
      borderRadius: "0.75rem",
      color: "white",
      minHeight: "48px",
      "&:hover": { borderColor: "rgba(168,85,247,0.5)" },
    }),
    singleValue: (base) => ({ ...base, color: "#f3e8ff" }),
    input: (base) => ({ ...base, color: "#f3e8ff" }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#1e1b4b",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "0.75rem",
      overflow: "hidden",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isFocused ? "rgba(168,85,247,0.2)" : "transparent",
      color: state.isFocused ? "#f3e8ff" : "#c084fc",
      "&:hover": { backgroundColor: "rgba(168,85,247,0.2)" },
    }),
    placeholder: (base) => ({ ...base, color: "#a855f7" }),
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  };

  return (
    <div className="space-y-5">
      <div>
        <label
          className="block mb-2 text-sm text-[#dfd9ff]"
          htmlFor="birthDate"
        >
          Data
        </label>
        <DateInput
          value={formState.birthDate}
          onChange={(date) => handleFormChange("birthDate", date)}
          placeholder="Selectează data..."
          id="birthDate"
          required
        />
        {errors.birthDate && (
          <p className="mt-1 text-xs text-red-400">{errors.birthDate}</p>
        )}
      </div>

      <div>
        <label
          className="block mb-2 text-sm text-[#dfd9ff]"
          htmlFor="birthHour"
        >
          Ora
        </label>
        <TimeInput
          value={formState.birthHour}
          onChange={(date) => handleFormChange("birthHour", date)}
          placeholder="Selectează ora..."
          id="birthHour"
          required
        />
        {errors.birthHour && (
          <p className="mt-1 text-xs text-red-400">{errors.birthHour}</p>
        )}
      </div>

      <div>
        <label
          className="block mb-2 text-sm text-[#dfd9ff]"
          htmlFor="birthCountry"
        >
          Țara
        </label>
        <Select
          id="birthCountry"
          options={options.countryOptions}
          value={
            options.countryOptions.find(
              (option) => option.value === formState.birthCountry,
            ) || null
          }
          onChange={handleCountryChange}
          styles={selectStyles}
          placeholder="Selectează țara..."
          isSearchable
          required
          maxMenuHeight={210}
          menuPortalTarget={
            typeof document !== "undefined" ? document.body : null
          }
          menuPosition="fixed"
        />
        {errors.birthCountry && (
          <p className="mt-1 text-xs text-red-400">{errors.birthCountry}</p>
        )}
      </div>

      <div>
        <label
          className="block mb-2 text-sm text-[#dfd9ff]"
          htmlFor="birthCounty"
        >
          Județ/Regiune
        </label>
        <Select
          id="birthCounty"
          options={options.stateOptions}
          value={
            options.stateOptions.find(
              (option) => option.value === formState.birthCounty,
            ) || null
          }
          onChange={handleCountyChange}
          styles={selectStyles}
          placeholder="Selectează județul..."
          isSearchable
          isDisabled={!formState.birthCountry}
          required
          maxMenuHeight={210}
          menuPortalTarget={
            typeof document !== "undefined" ? document.body : null
          }
          menuPosition="fixed"
        />
        {errors.birthCounty && (
          <p className="mt-1 text-xs text-red-400">{errors.birthCounty}</p>
        )}
      </div>

      <div>
        <label
          className="block mb-2 text-sm text-[#dfd9ff]"
          htmlFor="birthCity"
        >
          Oraș
        </label>
        <Select
          id="birthCity"
          options={options.cityOptions}
          value={
            options.cityOptions.find(
              (option) => option.value === formState.birthCity,
            ) || null
          }
          onChange={handleCityChange}
          styles={selectStyles}
          placeholder="Selectează orașul..."
          isSearchable
          isDisabled={!formState.birthCounty}
          required
          maxMenuHeight={210}
          menuPortalTarget={
            typeof document !== "undefined" ? document.body : null
          }
          menuPosition="fixed"
        />
        {errors.birthCity && (
          <p className="mt-1 text-xs text-red-400">{errors.birthCity}</p>
        )}
      </div>

      {errors.calculation && (
        <div className="p-3 text-sm text-red-400 border rounded-xl bg-red-500/10 border-red-500/20">
          {errors.calculation}
        </div>
      )}

      <button
        type="button"
        className="flex items-center justify-center w-full px-6 py-3 font-semibold text-white transition-all duration-300 cursor-pointer bg-linear-to-r rounded-xl from-cosmic-600 to-cosmic-500 hover:from-cosmic-500 hover:to-cosmic-400 shadow-glow-purple disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={formState.isCalculating}
        onClick={handleCalculateLunarPhase}
      >
        {formState.isCalculating ? (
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
            Se calculează...
          </>
        ) : (
          "Calculează Faza Lunară"
        )}
      </button>
    </div>
  );
};

export default LunarDataForm;
