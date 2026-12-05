import {
  formatTime,
  formatVisibility,
  formatWind,
  hasSunTimes,
} from "../utils/format";

function WeatherDetails({ weather, units }) {
  const sunTime = (time) =>
    hasSunTimes(weather) ? formatTime(time, weather.timezone) : "None today";

  const details = [
    { label: "Humidity", value: `${weather.main.humidity}%` },
    { label: "Wind", value: formatWind(weather.wind.speed, units) },
    { label: "Pressure", value: `${weather.main.pressure} hPa` },
    { label: "Visibility", value: formatVisibility(weather.visibility, units) },
    { label: "Sunrise", value: sunTime(weather.sys.sunrise) },
    { label: "Sunset", value: sunTime(weather.sys.sunset) },
  ];

  return (
    <dl className="details">
      {details.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default WeatherDetails;
