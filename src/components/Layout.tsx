import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  FaHome, FaUsers, FaDollarSign, FaChartBar, FaUser, 
  FaSignOutAlt, FaBars, FaTimes, FaUserCircle, FaBell,
  FaAngleDown, FaCog
} from "react-icons/fa";

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, currentUser, hasPermission } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3); // Пример количества уведомлений
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Закрытие меню пользователя при клике вне его
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const toggleUserMenu = () => {
    setUserMenuOpen(!userMenuOpen);
  };

  return (
    <div className="app-container">
      {/* Desktop Header */}
      <header className={`app-header desktop-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <div className="header-content">
            <Link to="/" className="app-logo">Texpo</Link>
            <nav className="app-nav desktop-nav">
              <Link to="/" className={`nav-link ${location.pathname === "/" ? "active" : ""}`}>
                <FaHome /> <span className="nav-text">Главная</span>
              </Link>
              {hasPermission('manageClients') && (
                <Link to="/clients" className={`nav-link ${location.pathname === "/clients" ? "active" : ""}`}>
                  <FaUsers /> <span className="nav-text">Клиенты</span>
                </Link>
              )}
              {hasPermission('manageSales') && (
                <Link to="/sales" className={`nav-link ${location.pathname === "/sales" ? "active" : ""}`}>
                  <FaDollarSign /> <span className="nav-text">Продажи</span>
                </Link>
              )}
              {hasPermission('viewReports') && (
                <Link to="/reports" className={`nav-link ${location.pathname === "/reports" ? "active" : ""}`}>
                  <FaChartBar /> <span className="nav-text">Отчеты</span>
                </Link>
              )}
              {hasPermission('manageUsers') && (
                <Link to="/users" className={`nav-link ${location.pathname === "/users" ? "active" : ""}`}>
                  <FaUsers /> <span className="nav-text">Пользователи</span>
                </Link>
              )}
            </nav>
            <div className="user-menu">
              <div className="notification-icon">
                <FaBell />
                {notificationCount > 0 && (
                  <span className="notification-badge">{notificationCount}</span>
                )}
              </div>
              <div className="user-dropdown" ref={userMenuRef}>
                <div className="user-info" onClick={toggleUserMenu}>
                  <FaUserCircle />
                  <span className="user-name">{currentUser?.name || "Администратор"}</span>
                  <FaAngleDown className={`dropdown-arrow ${userMenuOpen ? 'open' : ''}`} />
                </div>
                
                {userMenuOpen && (
                  <div className="user-dropdown-menu">
                    <Link to="/profile" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                      <FaUser />
                      <span>Мой профиль</span>
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item" onClick={handleLogout}>
                      <FaSignOutAlt />
                      <span>Выход</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            {/* Mobile menu toggle button */}
            <button className="mobile-menu-toggle" onClick={toggleMobileMenu}>
              <FaBars />
            </button>
          </div>
        </div>
      </header>
      
      {/* Mobile Header Overlay */}
      <div className={`mobile-header ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-menu">
          <button className="mobile-menu-close" onClick={toggleMobileMenu}>
            <FaTimes />
          </button>
          
          <div className="mobile-user-profile">
            <div className="mobile-user-avatar">
              <FaUserCircle />
            </div>
            <h3 className="mobile-user-name">{currentUser?.name || "Администратор"}</h3>
            <p className="mobile-user-email">{currentUser?.email || "admin@texpo.com"}</p>
          </div>
          
          <nav>
            <Link to="/" className={`nav-link ${location.pathname === "/" ? "active" : ""}`} onClick={() => setMobileMenuOpen(false)}>
              <FaHome /> <span>Главная</span>
            </Link>
            {hasPermission('manageClients') && (
              <Link to="/clients" className={`nav-link ${location.pathname === "/clients" ? "active" : ""}`} onClick={() => setMobileMenuOpen(false)}>
                <FaUsers /> <span>Клиенты</span>
              </Link>
            )}
            {hasPermission('manageSales') && (
              <Link to="/sales" className={`nav-link ${location.pathname === "/sales" ? "active" : ""}`} onClick={() => setMobileMenuOpen(false)}>
                <FaDollarSign /> <span>Продажи</span>
              </Link>
            )}
            {hasPermission('viewReports') && (
              <Link to="/reports" className={`nav-link ${location.pathname === "/reports" ? "active" : ""}`} onClick={() => setMobileMenuOpen(false)}>
                <FaChartBar /> <span>Отчеты</span>
              </Link>
            )}
            {hasPermission('manageUsers') && (
              <Link to="/users" className={`nav-link ${location.pathname === "/users" ? "active" : ""}`} onClick={() => setMobileMenuOpen(false)}>
                <FaUsers /> <span>Пользователи</span>
              </Link>
            )}
            <Link to="/profile" className="nav-link" onClick={() => setMobileMenuOpen(false)}>
              <FaUser /> <span>Профиль</span>
            </Link>
            <button onClick={handleLogout} className="nav-link logout-button">
              <FaSignOutAlt /> <span>Выход</span>
            </button>
          </nav>
        </div>
      </div>
      
      <main className="main-content">
        <div className="container">{children}</div>
      </main>
      
      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav">
        <Link to="/" className={`mobile-nav-item ${location.pathname === "/" ? "active" : ""}`}>
          <FaHome />
          <span className="nav-label">Главная</span>
        </Link>
        {hasPermission('manageClients') && (
          <Link to="/clients" className={`mobile-nav-item ${location.pathname === "/clients" ? "active" : ""}`}>
            <FaUsers />
            <span className="nav-label">Клиенты</span>
          </Link>
        )}
        {hasPermission('manageSales') && (
          <Link to="/sales" className={`mobile-nav-item ${location.pathname === "/sales" ? "active" : ""}`}>
            <FaDollarSign />
            <span className="nav-label">Продажи</span>
          </Link>
        )}
        <Link to="/profile" className={`mobile-nav-item ${location.pathname === "/profile" ? "active" : ""}`}>
          <FaUser />
          <span className="nav-label">Профиль</span>
        </Link>
      </nav>
      
      <footer className="app-footer">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Texpo. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
