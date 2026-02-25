import React, { useEffect, useState } from 'react';
import '../style/main.scss';

const BASE_URL = 'https://meteoapi.vercel.app/v1';
const LOCAL_STORAGE_KEY = 'favoriteCities';

export default function FavoriteCities() {
  const [cities, setCities] = useState([]);
  const [cityForecasts, setCityForecasts] = useState({});
  const [loadingCities, setLoadingCities] = useState(true);
  const [loadingForecast, setLoadingForecast] = useState({});
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    async function loadCities() {
      try {
        const res = await fetch(`${BASE_URL}/places`);
        const data = await res.json();
        setCities(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingCities(false);
      }
    }
    loadCities();
  }, []);

  useEffect(() => {
    const storedFavorites = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
    setFavorites(storedFavorites);
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const handleCityClick = async (city) => {
    if (cityForecasts[city.code]) return;

    setLoadingForecast(prev => ({ ...prev, [city.code]: true }));

    try {
      const res = await fetch(`${BASE_URL}/places/${city.code}/forecasts/long-term`);
      const data = await res.json();
      const allForecasts = data.forecastTimestamps || [];
      setCityForecasts(prev => ({
        ...prev,
        [city.code]: {
          currentForecast: allForecasts[0] || null,
          forecasts: allForecasts
        }
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingForecast(prev => ({ ...prev, [city.code]: false }));
    }
  };

  const toggleFavorite = (cityCode) => {
    setFavorites(prev => {
      if (prev.includes(cityCode)) {
        return prev.filter(c => c !== cityCode);
      } else {
        return [...prev, cityCode];
      }
    });
  };

  if (loadingCities) return <p className='loading'>Loading cities...</p>;

  // Фильтруем только избранные города
  const favoriteCities = cities.filter(city => favorites.includes(city.code));

  if (favoriteCities.length === 0) {
    return <p className='loading'>No favorite cities yet.</p>;
  }

  return (
    <main>
      {favoriteCities.map(city => {
        const forecastData = cityForecasts[city.code];
        const isFavorite = favorites.includes(city.code);
        const showHint = !forecastData && !loadingForecast[city.code];

        return (
          <div className='main-div' key={city.code} style={{ marginBottom: '20px' }}>
            <div className='city'>
              <h1 className='city-name' style={{ cursor: 'pointer' }} onClick={() => handleCityClick(city)}>
                {city.name} {loadingForecast[city.code] && '(Loading...)'}
              </h1>

              {showHint && <span className='hint'>press to load</span>}

              <button 
                className='favorite-button'
                onClick={() => toggleFavorite(city.code)}>
                {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              </button>

              {forecastData?.currentForecast && (
                <div className="local-info">
                  <div className="block temp">
                    <p>Temperature <br />{forecastData.currentForecast.airTemperature}°C</p>
                  </div>
                  <div className="block utemp">
                    <p>Feels Like <br />{forecastData.currentForecast.feelsLikeTemperature}°C</p>
                  </div>
                  <div className="block wind">
                    <p>Wind <br />{forecastData.currentForecast.windSpeed} m/s</p>
                  </div>
                  <div className="block con">
                    <p>Condition <br />{forecastData.currentForecast.conditionCode}</p>
                  </div>
                </div>
              )}

              {forecastData?.forecasts && forecastData.forecasts.length > 0 && (
                <ul className='main-list'>
                  {forecastData.forecasts.map((f, i) => (
                    <li className='item' key={i}>
                      <div className="block date">{new Date(f.forecastTimeUtc).toLocaleString()}</div>
                      <div className="block temp">Temperature <br />{f.airTemperature}°C</div>
                      <div className="block utemp">Feels Like <br />{f.feelsLikeTemperature}°C</div>
                      <div className="block wind">Wind <br />{f.windSpeed} m/s</div>
                      <div className="block condition">Condition <br />{f.conditionCode}</div>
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
