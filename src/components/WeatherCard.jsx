import {
  capitalize,
  formatDate,
  formatDegrees,
  getCountryName,
  getWeatherIconUrl,
} from "../utils/format";
import ForecastList from "./ForecastList";
import WeatherDetails from "./WeatherDetails";

function getStatusMessage(loading, error, weather) {
  if (loading) {
    return "Loading the weather";
  }

  if (!error && weather) {
    return `Showing the weather for ${weather.name}`;
  }

  return "";
}

function WeatherCard({ weather, forecast, loading, error, units }) {
  let content;

  if (error) {
    content = (
      <p className="error-message" role="alert">
        {error}
      </p>
    );
  } else if (weather) {
    const [condition] = weather.weather;

    content = (
      <>
        <header className="place">
          <h1>{weather.name}</h1>
          <p>
            {getCountryName(weather.sys.country)},{" "}
            {formatDate(weather.dt, weather.timezone)}
          </p>
        </header>

        <div className="now">
          <p className="temperature">
            {formatDegrees(weather.main.temp, units)}
          </p>

          <div className="condition">
            <img
              src={getWeatherIconUrl(condition.icon)}
              alt=""
              width="100"
              height="100"
            />
            <p className="description">{capitalize(condition.description)}</p>
            <p>Feels like {formatDegrees(weather.main.feels_like, units)}</p>
          </div>
        </div>

        <WeatherDetails weather={weather} units={units} />

        {forecast.length > 0 && (
          <ForecastList forecast={forecast} units={units} />
        )}
      </>
    );
  } else if (loading) {
    content = <p className="placeholder">Loading the weather…</p>;
  }

  return (
    <section className={`report ${loading ? "is-loading" : ""}`} aria-busy={loading}>
      {/* Not visible, but read out by screen readers */}
      <p className="visually-hidden" role="status">
        {getStatusMessage(loading, error, weather)}
      </p>

      {content}
    </section>
  );
}

export default WeatherCard;
