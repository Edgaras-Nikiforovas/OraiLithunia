import { Link } from 'react-router-dom'

import '../style/fonts.css';
import '../style/header.scss';

const Header = () => {
    return (
        <header>
            <div className="header-div">
                <div className="logo-container-div">
                    <Link className='logo' to="/">Orai</Link>
                </div>
                <nav>
                    <ul>
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/all-cities">City</Link></li>
                        <li><Link to="/favorite-cities">Favorites City</Link></li>
                    </ul>
                </nav>
            </div>
        </header>
    );
}

export default Header;
