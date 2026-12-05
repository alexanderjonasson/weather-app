import {
  capitalize,
  formatDegrees,
  formatForecastDay,
  getRangePosition,
  getWeatherIconUrl,
} from "../utils/format";

function ForecastList({ forecast, units }) {
  const scaleMin = Math.min(...forecast.map((day) => day.minTemp));
  const scaleMax = Math.max(...forecast.map((day) => day.maxTemp));

  return (
    <section className="forecast">
      <h2>Next three days</h2>

      <ol>
        {forecast.map((day) => {
          const { left, width } = getRangePosition(
            day.minTemp,
            day.maxTemp,
            scaleMin,
            scaleMax,
          );

          return (
            <li key={day.date}>
              <span className="day">{formatForecastDay(day.date)}</span>

              <img
                src={getWeatherIconUrl(day.icon)}
                alt={capitalize(day.description)}
                title={capitalize(day.description)}
                width="44"
                height="44"
              />

              <span className="low">
                <span className="visually-hidden">Low </span>
                {formatDegrees(day.minTemp, units)}
              </span>

              <span className="range" aria-hidden="true">
                <span style={{ left: `${left}%`, width: `${width}%` }} />
              </span>

              <span className="high">
                <span className="visually-hidden">High </span>
                {formatDegrees(day.maxTemp, units)}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default ForecastList;
