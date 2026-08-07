import { motion } from 'framer-motion';

function ForecastSection({ hourly, daily }) {
  return (
    <section className="forecast-card">
      <h3>Hourly Forecast</h3>
      <div className="hourly-row">
        {hourly.slice(0, 6).map((item) => (
          <motion.div key={item.time} className="hour-card" whileHover={{ y: -4 }}>
            <div>{item.time}</div>
            <div style={{ fontSize: '1.2rem', margin: '6px 0' }}>{item.icon}</div>
            <div>{Math.round(item.temp)}°</div>
          </motion.div>
        ))}
      </div>

      <h3 style={{ marginTop: '18px' }}>5-Day Forecast</h3>
      {daily.slice(0, 5).map((day) => (
        <div key={day.day} className="day-card">
          <span>{day.day}</span>
          <span>{day.icon}</span>
          <span>{Math.round(day.temp)}°</span>
        </div>
      ))}
    </section>
  );
}

export default ForecastSection;
