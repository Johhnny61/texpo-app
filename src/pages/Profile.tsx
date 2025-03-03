import React, { useState, useEffect } from 'react';
import { FaUser, FaAt, FaPhoneAlt, FaUserTie, FaCity, FaCalendarAlt, FaEdit, FaKey, FaHistory, FaLock, FaCheck, FaTimes } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Profile: React.FC = () => {
  const { currentUser, updateUserProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'info' | 'security' | 'activity'>('info');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    department: '',
    language: 'ru',
    theme: 'light'
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState('');

  // Заглушка для активности пользователя
  const mockActivity = [
    { 
      id: 1, 
      action: 'Вход в систему', 
      date: '2025-03-15 15:30:00', 
      details: 'IP: 192.168.1.1, Chrome на Windows' 
    },
    { 
      id: 2, 
      action: 'Создание продажи', 
      date: '2025-03-15 15:45:00', 
      details: 'Продажа #125 для клиента "ООО Инновации"' 
    },
    { 
      id: 3, 
      action: 'Редактирование клиента', 
      date: '2025-03-14 10:22:00', 
      details: 'Клиент #3 "Сергей Иванов"' 
    },
    { 
      id: 4, 
      action: 'Экспорт отчета', 
      date: '2025-03-12 14:15:00', 
      details: 'Отчет по продажам за Февраль 2025' 
    },
    { 
      id: 5, 
      action: 'Выход из системы', 
      date: '2025-03-10 18:30:00', 
      details: 'Сессия: 2h 45m' 
    }
  ];

  useEffect(() => {
    // Инициализируем форму данными текущего пользователя
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        position: currentUser.position || '',
        department: currentUser.department || '',
        language: currentUser.language || 'ru',
        theme: currentUser.theme || 'light'
      });
    }
  }, [currentUser]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const saveProfile = async () => {
    setIsSaving(true);
    
    try {
      const success = await updateUserProfile(formData);
      if (success) {
        setSuccessMessage('Профиль успешно обновлен');
        setIsEditing(false);
      } else {
        setSuccessMessage('Произошла ошибка при обновлении профиля');
      }
    } catch (err) {
      console.error("Ошибка при обновлении профиля:", err);
      setSuccessMessage('Произошла ошибка при обновлении профиля. Попробуйте еще раз.');
    } finally {
      setIsSaving(false);
    }
  };

  const changePassword = async () => {
    setIsSaving(true);
    
    // Проверка паролей
    const errors = [];
    
    if (!passwordData.currentPassword) {
      errors.push('Введите текущий пароль');
    }
    
    if (passwordData.newPassword.length < 8) {
      errors.push('Новый пароль должен содержать не менее 8 символов');
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.push('Пароли не совпадают');
    }
    
    if (errors.length > 0) {
      setPasswordErrors(errors);
      setIsSaving(false);
      return;
    }
    
    try {
      const success = await updateUserProfile({ ...formData, password: passwordData.newPassword });
      if (success) {
        setSuccessMessage('Пароль успешно изменен');
        setIsChangingPassword(false);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        setSuccessMessage('Произошла ошибка при изменении пароля');
      }
    } catch (err) {
      console.error("Ошибка при изменении пароля:", err);
      setSuccessMessage('Произошла ошибка при изменении пароля. Попробуйте еще раз.');
    } finally {
      setIsSaving(false);
    }
  };

  const getRoleName = () => {
    if (!currentUser || !currentUser.role) return "Пользователь";
    switch (currentUser.role) {
      case "admin": return "Администратор";
      case "manager": return "Менеджер";
      // case "accountant": return "Бухгалтер"; // Удалено, так как этого типа нет в UserRole
      default: return "Пользователь";
    }
  };

  return (
    <div className="profile-page">
      <header className="page-header">
        <h1 className="page-heading">Профиль пользователя</h1>
        <p className="page-text">Управление личными данными и безопасностью</p>
      </header>

      {successMessage && (
        <div className="success-message">
          <FaCheck /> {successMessage}
        </div>
      )}

      <div className="profile-container">
        <div className="profile-sidebar">
          <div className="profile-avatar">
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <h2 className="profile-name">{currentUser?.name}</h2>
          <div className="profile-role">{getRoleName()}</div>
          
          <div className="profile-tabs">
            <button 
              className={`profile-tab ${activeTab === 'info' ? 'active' : ''}`}
              onClick={() => setActiveTab('info')}
            >
              <FaUser /> Личная информация
            </button>
            <button 
              className={`profile-tab ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <FaKey /> Безопасность
            </button>
            <button 
              className={`profile-tab ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              <FaHistory /> История активности
            </button>
          </div>
        </div>

        <div className="profile-content">
          {activeTab === 'info' && (
            <div className="profile-section">
              <div className="section-header">
                <h3 className="section-title">Личная информация</h3>
                {!isEditing ? (
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => setIsEditing(true)}
                  >
                    Редактировать
                  </button>
                ) : (
                  <div className="header-actions">
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => setIsEditing(false)}
                      disabled={isSaving}
                    >
                      Отмена
                    </button>
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={saveProfile}
                      disabled={isSaving}
                    >
                      {isSaving ? 'Сохранение...' : 'Сохранить'}
                    </button>
                  </div>
                )}
              </div>

              {!isEditing ? (
                <div className="info-display">
                  <div className="info-row">
                    <div className="info-label"><FaAt /> Email</div>
                    <div className="info-value">{currentUser?.email || "Не указан"}</div>
                  </div>
                  <div className="info-row">
                    <div className="info-label"><FaPhoneAlt /> Телефон</div>
                    <div className="info-value">{currentUser?.phone || "Не указан"}</div>
                  </div>
                  <div className="info-row">
                    <div className="info-label"><FaUserTie /> Должность</div>
                    <div className="info-value">{currentUser?.position || "Не указана"}</div>
                  </div>
                  <div className="info-row">
                    <div className="info-label"><FaCity /> Отдел</div>
                    <div className="info-value">{currentUser?.department || "Не указан"}</div>
                  </div>
                  <div className="info-row">
                    <div className="info-label"><FaCalendarAlt /> Дата регистрации</div>
                    <div className="info-value"> {currentUser?.registrationDate ? new Date(currentUser.registrationDate).toLocaleDateString() : "Не указана"} </div>
                  </div>
                </div>
              ) : (
                <div className="info-form">
                  <div className="form-group">
                    <label htmlFor="name" className="form-label">Имя</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      className="form-control"
                      value={formData.name}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone" className="form-label">Телефон</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="form-control"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+7 (___) ___-__-__"
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="position" className="form-label">Должность</label>
                      <input
                        type="text"
                        id="position"
                        name="position"
                        className="form-control"
                        value={formData.position}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="department" className="form-label">Отдел</label>
                      <input
                        type="text"
                        id="department"
                        name="department"
                        className="form-control"
                        value={formData.department}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="preferences-section">
                <h4 className="subsection-title">Настройки</h4>
                
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="language" className="form-label">Язык интерфейса</label>
                    <select
                      id="language"
                      name="language"
                      className="form-control"
                      value={formData.language}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                    >
                      <option value="ru">Русский</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="theme" className="form-label">Тема</label>
                    <select
                      id="theme"
                      name="theme"
                      className="form-control"
                      value={formData.theme}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                    >
                      <option value="light">Светлая</option>
                      <option value="dark">Темная</option>
                      <option value="system">Системная</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="profile-section">
              <div className="section-header">
                <h3 className="section-title">Безопасность</h3>
              </div>

              <div className="card security-card">
                <div className="card-content">
                  <div className="card-icon">
                    <FaLock />
                  </div>
                  <div className="card-text">
                    <h4>Пароль</h4>
                    <p>Пароль должен содержать не менее 8 символов и включать буквы, цифры и специальные символы.</p>
                  </div>
                </div>
                <div className="card-action">
                  <button 
                    className="btn btn-primary"
                    onClick={() => setIsChangingPassword(true)}
                  >
                    Изменить пароль
                  </button>
                </div>
              </div>

              {isChangingPassword && (
                <div className="password-form">
                  {passwordErrors.length > 0 && (
                    <div className="error-messages">
                      {passwordErrors.map((error, index) => (
                        <div key={index} className="error-message">
                          <FaTimes /> {error}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label htmlFor="currentPassword" className="form-label">Текущий пароль</label>
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      className="form-control"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="newPassword" className="form-label">Новый пароль</label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      className="form-control"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="confirmPassword" className="form-label">Подтвердите пароль</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      className="form-control"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                    />
                  </div>
                  <div className="form-buttons">
                    <button 
                      className="btn btn-secondary"
                      onClick={() => {
                        setIsChangingPassword(false);
                        setPasswordErrors([]);
                        setPasswordData({
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: ''
                        });
                      }}
                      disabled={isSaving}
                    >
                      Отмена
                    </button>
                    <button 
                      className="btn btn-primary"
                      onClick={changePassword}
                      disabled={isSaving}
                    >
                      {isSaving ? 'Сохранение...' : 'Сохранить'}
                    </button>
                  </div>
                </div>
              )}

              <div className="security-info">
                <div className="info-row">
                  <div className="info-label">Последний вход</div>
                  <div className="info-value">15 марта 2025, 15:30</div>
                </div>
                <div className="info-row">
                  <div className="info-label">IP-адрес</div>
                  <div className="info-value">192.168.1.1</div>
                </div>
                <div className="info-row">
                  <div className="info-label">Дата регистрации</div>
                  <div className="info-value">1 января 2025</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="profile-section">
              <div className="section-header">
                <h3 className="section-title">История активности</h3>
              </div>

              <div className="activity-list">
                {mockActivity.map(activity => (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-icon">
                      <FaHistory />
                    </div>
                    <div className="activity-content">
                      <div className="activity-header">
                        <div className="activity-action">{activity.action}</div>
                        <div className="activity-date">{new Date(activity.date).toLocaleString('ru-RU')}</div>
                      </div>
                      <div className="activity-details">{activity.details}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
