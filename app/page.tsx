'use client';

import { useEffect, useState } from "react";

type WeatherSummary = {
  city: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
};

export default function HomePage() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    try {
      const response = await fetch("/api/history");
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to fetch history.");
      }
      setHistory(data.history.map((item: { city: string }) => item.city));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSearch = async (value?: string) => {
    const searchValue = (value ?? city).trim();
    if (!searchValue) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/destination?city=${encodeURIComponent(searchValue)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Weather lookup failed.");
      }

      setWeather(data.weather);
      setCity(data.city);
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="card hero-card">
        <div>
          <p className="eyebrow">TripScout</p>
          <h1>Find weather insights for any destination.</h1>
          <p className="subtitle">
            Search a city, review the live forecast, and revisit recent destinations instantly.
          </p>
        </div>

        <div className="search-row">
          <input
            value={city}
            onChange={(event) => setCity(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSearch();
              }
            }}
            placeholder="Search for a city"
          />
          <button onClick={() => handleSearch()} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error ? <p className="error">{error}</p> : null}
      </section>

      <section className="card results-card">
        {weather ? (
          <>
            <div className="results-header">
              <div>
                <p className="eyebrow">Current weather</p>
                <h2>{weather.city}</h2>
              </div>
              <div className="temp-pill">{Math.round(weather.temperature)}°C</div>
            </div>
            <p className="weather-description">{weather.description}</p>
            <div className="metrics">
              <div>
                <span>Humidity</span>
                <strong>{weather.humidity}%</strong>
              </div>
              <div>
                <span>Wind</span>
                <strong>{weather.windSpeed} m/s</strong>
              </div>
            </div>
          </>
        ) : (
          <p className="placeholder">Search a city to view weather details here.</p>
        )}
      </section>

      <section className="card history-card">
        <div className="results-header">
          <div>
            <p className="eyebrow">Recent searches</p>
            <h2>Recently viewed cities</h2>
          </div>
        </div>

        <div className="tags">
          {history.length > 0 ? (
            history.map((item) => (
              <button key={item} className="tag" onClick={() => handleSearch(item)}>
                {item}
              </button>
            ))
          ) : (
            <p className="placeholder">No searches saved yet.</p>
          )}
        </div>
      </section>
    </main>
  );
}
