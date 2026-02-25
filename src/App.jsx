import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './Components/Header.jsx';
import './App.scss';

import { ROUTES } from './Constants/ConstantsRoute';

import AllCities from './Components/All.jsx';
import Main from './Components/Main.jsx';
import FavoriteCities from './Components/Fav.jsx';

const App = () => {
  return (
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path={ROUTES.Home} element={<Main />} />
          <Route path={ROUTES.AllCities} element={<AllCities />} />
          <Route path={ROUTES.FavoriteCities} element={<FavoriteCities />} />
        </Routes>
      </BrowserRouter>
  );
}

export default App;
