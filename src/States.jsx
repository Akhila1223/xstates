import { useEffect, useState } from "react";

const API_URL = "https://location-selector.labs.crio.do";

export default function Country() {
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [error, setError] = useState(null);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCountries() {
      try {
        setError(null);
        const res = await fetch(`${API_URL}/countries`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setCountries(await res.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err);
      } finally {
        if (!controller.signal.aborted) setLoadingCountries(false);
      }
    }

    fetchCountries();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setStates([]);
    setState("");
    setCities([]);
    setCity("");
    setLoadingStates(false);
    setLoadingCities(false);

    if (!country) return () => controller.abort();

    async function fetchStates() {
      try {
        setError(null);
        setLoadingStates(true);
        const res = await fetch(
          `${API_URL}/country=${encodeURIComponent(country)}/states`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setStates(await res.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err);
      } finally {
        if (!controller.signal.aborted) setLoadingStates(false);
      }
    }

    fetchStates();
    return () => controller.abort();
  }, [country]);

  useEffect(() => {
    const controller = new AbortController();
    setCities([]);
    setCity("");
    setLoadingCities(false);

    if (!country || !state) return () => controller.abort();

    async function fetchCities() {
      try {
        setError(null);
        setLoadingCities(true);
        const res = await fetch(
          `${API_URL}/country=${encodeURIComponent(country)}/state=${encodeURIComponent(state)}/cities`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setCities(await res.json());
      } catch (err) {
        if (err.name !== "AbortError") setError(err);
      } finally {
        if (!controller.signal.aborted) setLoadingCities(false);
      }
    }

    fetchCities();
    return () => controller.abort();
  }, [country, state]);

  return (
    <div className="country-container">
      <h1>Country component</h1>

      <div className="countries">
        {error && <p>Error: {error.message}</p>}

        <select
          value={country}
          disabled={loadingCountries}
          onChange={(e) => setCountry(e.target.value)}
        >
          <option value="">
            {loadingCountries ? "Loading countries..." : "Choose a country"}
          </option>

          {countries.map((countryName) => (
            <option key={countryName} value={countryName}>
              {countryName}
            </option>
          ))}
        </select>

        <select
          value={state}
          disabled={!country || loadingStates || states.length === 0}
          onChange={(e) => setState(e.target.value)}
        >
          <option value="">
            {loadingStates ? "Loading states..." : "Choose a state"}
          </option>

          {states.map((stateName) => (
            <option key={stateName} value={stateName}>
              {stateName}
            </option>
          ))}
        </select>

        <select
          value={city}
          disabled={!state || loadingCities || cities.length === 0}
          onChange={(e) => setCity(e.target.value)}
        >
          <option value="">
            {loadingCities ? "Loading cities..." : "Choose a city"}
          </option>

          {cities.map((cityName) => (
            <option key={cityName} value={cityName}>
              {cityName}
            </option>
          ))}
        </select>
      </div>

      {city && (
        <p>
          You selected {city}, {state}, {country}
        </p>
      )}
    </div>
  );
}
