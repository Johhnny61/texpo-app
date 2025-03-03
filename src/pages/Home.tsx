import React, { useState } from 'react';
import { FaUsers, FaShoppingCart, FaCalendarAlt, FaChartLine, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Заглушка для статистических данных
const mockStats = {
  totalSales: 152800,
  totalClients: 54,
  totalOrders: 128,
  averageOrderValue: 1193.75,
  recentSales: [
    { id: 5, client: 'Дмитрий Новиков', amount: 8000, date: '2025-03-10', status: 'cancelled' },
    { id: 4, client: 'Мария Кузнецова', amount: 7350, date: '2025-03-05', status: 'new' },
    { id: 3, client: 'Сергей Иванов', amount: 7500, date: '2025-03-01', status: 'processing' },
    { id: 2, client: 'Анна Сидорова', amount: 8700, date: '2025-02-22', status: 'completed' },
    { id: 1, client: 'Иван Петров', amount: 6250, date: '2025-02-20', status: 'completed' }
  ],
  topClients: [
    { id: 2, name: 'Анна Сидорова', totalSpent: 22450, ordersCount: 3 },
    { id: 1, name: 'Иван Петров', totalSpent: 18750, ordersCount: 4 },
    { id: 5, name: 'Дмитрий Новиков', totalSpent: 15300, ordersCount: 2 },
    { id: 4, name: 'Мария Кузнецова', totalSpent: 14200, ordersCount: 3 }
  ],
  salesByMonth: [
    { month: 'Янв', amount: 12500 },
    { month: 'Фев', amount: 18700 },
    { month: 'Мар', amount: 22800 },
    { month: 'Апр', amount: 15400 },
    { month: 'Май', amount: 19200 },
    { month: 'Июн', amount: 21300 },
    { month: 'Июл', amount: 18200 },
    { month: 'Авг', amount: 16700 },
    { month: 'Сен', amount: 0 },
    { month: 'Окт', amount: 0 },
    { month: 'Ноя', amount: 0 },
    { month: 'Дек', amount: 0 }
  ],
  previousPeriodSales: 144200,
  growthRate: 5.96
};

const Home: React.FC = () => {
  const { currentUser } = useAuth();
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  
  // Функция для форматирования суммы
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('ru-RU') + ' ₽';
  };
  
  // Функция для определения класса статуса
  const getStatusClass = (status: string) => {
    switch(status) {
      case 'new': return 'status-new';
      case 'processing': return 'status-processing';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  };
  
  // Функция для отображения статуса в читаемом виде
  const getStatusText = (status: string) => {
    switch(status) {
      case 'new': return 'Новый';
      case 'processing': return 'В обработке';
      case 'completed': return 'Завершен';
      case 'cancelled': return 'Отменен';
      default: return status;
    }
  };
  
  // Расчёт максимального значения для графика
  const maxSalesValue = Math.max(...mockStats.salesByMonth.map(item => item.amount));
  
  // Функция для вычисления высоты столбца
  const getBarHeight = (amount: number) => {
    return maxSalesValue > 0 ? (amount / maxSalesValue * 100) + '%' : '0%';
  };

  return (
    <div className="dashboard">
      <header className="page-header">
        <div>
          <h1 className="page-heading">Дашборд</h1>
          <p className="page-text">Добро пожаловать, {currentUser?.name || 'Пользователь'}!</p>
        </div>
        <div className="period-selector">
          <button 
            className={`period-btn ${period === 'day' ? 'active' : ''}`}
            onClick={() => setPeriod('day')}
          >
            День
          </button>
          <button 
            className={`period-btn ${period === 'week' ? 'active' : ''}`}
            onClick={() => setPeriod('week')}
          >
            Неделя
          </button>
          <button 
            className={`period-btn ${period === 'month' ? 'active' : ''}`}
            onClick={() => setPeriod('month')}
          >
            Месяц
          </button>
          <button 
            className={`period-btn ${period === 'year' ? 'active' : ''}`}
            onClick={() => setPeriod('year')}
          >
            Год
          </button>
        </div>
      </header>

      <div className="stat-cards-row">
        <div className="stat-card primary">
          <div className="stat-card-icon">
            <FaShoppingCart />
          </div>
          <div className="stat-card-content">
            <div className="stat-title">Общая выручка</div>
            <div className="stat-value">{formatCurrency(mockStats.totalSales)}</div>
            <div className={`stat-change ${mockStats.growthRate > 0 ? 'positive' : 'negative'}`}>
              {mockStats.growthRate > 0 ? <FaArrowUp /> : <FaArrowDown />}
              {Math.abs(mockStats.growthRate).toFixed(1)}% по сравнению с прошлым {period === 'year' ? 'годом' : period === 'month' ? 'месяцем' : period === 'week' ? 'неделей' : 'днем'}
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-icon">
            <FaUsers />
          </div>
          <div className="stat-card-content">
            <div className="stat-title">Клиентов</div>
            <div className="stat-value">{mockStats.totalClients}</div>
            <Link to="/clients" className="stat-link">Просмотреть всех клиентов</Link>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-icon">
            <FaShoppingCart />
          </div>
          <div className="stat-card-content">
            <div className="stat-title">Заказов</div>
            <div className="stat-value">{mockStats.totalOrders}</div>
            <Link to="/sales" className="stat-link">Управление продажами</Link>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-icon">
            <FaChartLine />
          </div>
          <div className="stat-card-content">
            <div className="stat-title">Средний чек</div>
            <div className="stat-value">{formatCurrency(mockStats.averageOrderValue)}</div>
            <div className="stat-note">На основе всех заказов</div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Продажи по месяцам</h3>
          </div>
          <div className="chart-container">
            <div className="bar-chart">
              {mockStats.salesByMonth.map((item, index) => (
                <div key={index} className="chart-column">
                  <div className="chart-bar-container">
                    <div 
                      className="chart-bar" 
                      style={{ height: getBarHeight(item.amount) }}
                      data-value={item.amount > 0 ? formatCurrency(item.amount) : ''}
                    ></div>
                  </div>
                  <div className="chart-label">{item.month}</div>
                </div>
              ))}
            </div>
            <div className="chart-y-axis">
              <div className="y-axis-label">{formatCurrency(maxSalesValue)}</div>
              <div className="y-axis-label">{formatCurrency(maxSalesValue * 0.75)}</div>
              <div className="y-axis-label">{formatCurrency(maxSalesValue * 0.5)}</div>
              <div className="y-axis-label">{formatCurrency(maxSalesValue * 0.25)}</div>
              <div className="y-axis-label">0 ₽</div>
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h3>Последние продажи</h3>
            <Link to="/sales" className="view-all-link">Посмотреть все</Link>
          </div>
          <div className="recent-sales">
            {mockStats.recentSales.map(sale => (
              <div key={sale.id} className="recent-sale-item">
                <div className="sale-info">
                  <div className="sale-client">{sale.client}</div>
                  <div className="sale-meta">
                    <span className="sale-id">№{sale.id}</span>
                    <span className="sale-date">{new Date(sale.date).toLocaleDateString('ru-RU')}</span>
                  </div>
                </div>
                <div className="sale-details">
                  <div className="sale-amount">{formatCurrency(sale.amount)}</div>
                  <span className={`status-badge ${getStatusClass(sale.status)}`}>
                    {getStatusText(sale.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h3>Лучшие клиенты</h3>
            <Link to="/clients" className="view-all-link">Посмотреть всех</Link>
          </div>
          <div className="top-clients">
            {mockStats.topClients.map(client => (
              <div key={client.id} className="top-client-item">
                <div className="client-rank">{client.id}</div>
                <div className="client-info">
                  <div className="client-name">{client.name}</div>
                  <div className="client-orders">{client.ordersCount} {
                    client.ordersCount % 10 === 1 && client.ordersCount % 100 !== 11 ? 'заказ' : 
                    (client.ordersCount % 10 >= 2 && client.ordersCount % 10 <= 4 && 
                     (client.ordersCount % 100 < 10 || client.ordersCount % 100 >= 20)) ? 'заказа' : 'заказов'
                  }</div>
                </div>
                <div className="client-spent">{formatCurrency(client.totalSpent)}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h3>Календарь событий</h3>
          </div>
          <div className="calendar-container">
            <div className="calendar-header">
              <div className="calendar-control">
                <FaCalendarAlt /> Август 2023
              </div>
            </div>
            <div className="calendar-events">
              <div className="event">
                <div className="event-date">
                  <div className="event-day">15</div>
                  <div className="event-month">Авг</div>
                </div>
                <div className="event-content">
                  <div className="event-title">Встреча с ООО "Инновации"</div>
                  <div className="event-time">14:00 - 15:30</div>
                </div>
              </div>
              <div className="event">
                <div className="event-date">
                  <div className="event-day">18</div>
                  <div className="event-month">Авг</div>
                </div>
                <div className="event-content">
                  <div className="event-title">Презентация новой коллекции</div>
                  <div className="event-time">11:00 - 13:00</div>
                </div>
              </div>
              <div className="event">
                <div className="event-date">
                  <div className="event-day">22</div>
                  <div className="event-month">Авг</div>
                </div>
                <div className="event-content">
                  <div className="event-title">Подписание контракта с "ТекстильПром"</div>
                  <div className="event-time">10:30 - 11:30</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
