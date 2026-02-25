import React, { useEffect, useState } from 'react';

import '../style/main.scss';

const BASE_URL = 'https://meteoapi.vercel.app/v1';
const MAIN_CITIES = ['Vilnius', 'Kaunas', 'Klaipėda'];

export default function Home() {
  const [forecasts, setForecasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMainCities() {
      try {
        const res = await fetch(`${BASE_URL}/places`);
        const cityList = await res.json();

        const mainCities = cityList.filter(c => MAIN_CITIES.includes(c.name));

        const forecastsPromises = mainCities.map(async (city) => {
          const res = await fetch(`${BASE_URL}/places/${city.code}/forecasts/long-term`);
          const data = await res.json();
          const allForecasts = data.forecastTimestamps || [];
          return {
            cityName: city.name,
            currentForecast: allForecasts[0] || null,
            forecasts: allForecasts
          };
        });

        const results = await Promise.all(forecastsPromises);
        setForecasts(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadMainCities();
  }, []);

  return (
    <main>
      {loading && <p className='loading'>Loading...</p>}

      {forecasts.map((cityData, idx) => {
        const now = cityData.currentForecast;
        return (
            <div className='main-div' key={idx} style={{marginBottom: '20px'}}>
                <div className='city'>
                    <h1 className='city-name'>{cityData.cityName}</h1>
                    {now && (
                        <div className="local-info">
                            <div className="block temp">
                                <p>Temperature <br />{now.airTemperature}°C</p>
                            </div>
                            <div className="block utemp">
                                <p>Look Like <br /><span>{now.feelsLikeTemperature}°C</span></p>
                            </div>
                            <div className="block wind">
                                <p>Wind <br /> <span>{now.windSpeed} m/s</span></p>
                            </div>
                            <div className="block con">
                                <p>Condition <br /> <span>{now.conditionCode}</span></p>
                            </div>
                        </div>
                    )}
                    {cityData.forecasts && cityData.forecasts.length > 0 && (
                        <ul className='main-list'>
                            {cityData.forecasts.map((f, i) => (
                                <li className='item' key={i}>
                                    <div className="block date">
                                        {new Date(f.forecastTimeUtc).toLocaleString()}
                                    </div>
                                    <div className="block temp">
                                        Temperature <br />{f.airTemperature}°C <br />
                                    </div>
                                    <div className="block utemp">
                                        <p>Feels Like <br />{f.feelsLikeTemperature}°C</p>
                                    </div>
                                    <div className="block wind">
                                        <p>Wind <br />{f.windSpeed} m/s</p>
                                    </div>
                                    <div className="block condition">
                                        <p>Condition <br /> {f.conditionCode}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        );
     })}
    </main>
  );
}