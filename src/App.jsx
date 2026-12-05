import { useEffect, useState } from "react";
import "./App.css";
import RecentSearches from "./components/RecentSearches";
import SearchForm from "./components/SearchForm";
import UnitToggle from "./components/UnitToggle";
import WeatherCard from "./components/WeatherCard";
import { useCitySuggestions } from "./hooks/useCitySuggestions";
import { useRecentSearches } from "./hooks/useRecentSearches";
import { useStoredState } from "./hooks/useStoredState";
import { useWeather } from "./hooks/useWeather";
import { getWeatherClass, isNight } from "./utils/format";

const DEFAULT_CITY = "Stockholm";

function App() {
  const [city, setCity] = useState("");
  const [units, setUnits] = useStoredState("weather-app:units", "metric");

  const {
    weather,
    forecast,
    loading,
    error,
    searchByCity,
    searchByCoordinates,
    searchByCurrentLocation,
  } = useWeather();

  const { suggestions, requestSuggestions, clearSuggestions } =
    useCitySuggestions();

  const { recent, addRecent, clearRecent } = useRecentSearches();

  // Opens on the last city you looked at, so the page is never empty
  useEffect(() => {
    const [lastPlace] = recent;

    if (lastPlace) {
      searchByCoordinates(lastPlace.lat, lastPlace.lon);
    } else {
      searchByCity(DEFAULT_CITY);
    }
    // Only on the first load: later searches come from the user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (weather?.name) {
      addRecent({
        name: weather.name,
        lat: weather.coord.lat,
        lon: weather.coord.lon,
      });
    }
  }, [weather, addRecent]);

  function handleCityChange(value) {
    setCity(value);
    requestSuggestions(value);
  }

  function handleSubmit() {
    clearSuggestions();
    searchByCity(city);
  }

  function handleSuggestionSelect(suggestion) {
    setCity(suggestion.name);
    clearSuggestions();
    searchByCoordinates(suggestion.lat, suggestion.lon);
  }

  function handleRecentSelect(place) {
    setCity(place.name);
    clearSuggestions();
    searchByCoordinates(place.lat, place.lon);
  }

  function handleLocationClick() {
    clearSuggestions();
    searchByCurrentLocation();
  }

  const skyClass = weather
    ? `${getWeatherClass(weather.weather[0].id)} ${isNight(weather) ? "is-night" : ""}`
    : "weather-default";

  return (
    <div className={`sky ${skyClass}`}>
      <main className="container">
        <div className="toolbar">
          <SearchForm
            city={city}
            suggestions={suggestions}
            onCityChange={handleCityChange}
            onSubmit={handleSubmit}
            onSelectSuggestion={handleSuggestionSelect}
          />

          <button
            type="button"
            className="location-button"
            onClick={handleLocationClick}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
            </svg>
            My location
          </button>

          <UnitToggle units={units} onChange={setUnits} />
        </div>

        <RecentSearches
          places={recent}
          onSelect={handleRecentSelect}
          onClear={clearRecent}
        />

        <WeatherCard
          weather={weather}
          forecast={forecast}
          loading={loading}
          error={error}
          units={units}
        />
      </main>
    </div>
  );
}

export default App;
