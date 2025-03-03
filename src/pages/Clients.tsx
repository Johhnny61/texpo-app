import React, { useState, useEffect } from 'react';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaFilter, FaEnvelope, FaPhone } from 'react-icons/fa';
import ViewToggle, { ViewMode } from '../components/ViewToggle';

// Типы данных
interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  company: string;
  createdAt: string;
}

// Заглушка для данных клиентов
const mockClients: Client[] = [
  {
    id: 1,
    name: 'Иван Петров',
    email: 'ivan@company.ru',
    phone: '+7 (901) 123-45-67',
    address: 'г. Москва, ул. Ленина, 10',
    company: 'ООО "Инновации"',
    createdAt: '2025-02-15'
  },
  {
    id: 2,
    name: 'Анна Сидорова',
    email: 'anna@textilprom.ru',
    phone: '+7 (902) 987-65-43',
    address: 'г. Санкт-Петербург, пр. Невский, 25',
    company: 'ЗАО "ТекстильПром"',
    createdAt: '2025-02-20'
  },
  {
    id: 3,
    name: 'Сергей Иванов',
    email: 'sergey@fabrika.ru',
    phone: '+7 (903) 456-78-90',
    address: 'г. Екатеринбург, ул. Мира, 15',
    company: 'АО "Фабрика одежды"',
    createdAt: '2025-02-25'
  },
  {
    id: 4,
    name: 'Мария Кузнецова',
    email: 'maria@texservice.ru',
    phone: '+7 (904) 321-09-87',
    address: 'г. Казань, ул. Пушкина, 5',
    company: 'ИП Кузнецова М.В.',
    createdAt: '2025-03-01'
  },
  {
    id: 5,
    name: 'Дмитрий Новиков',
    email: 'dmitry@texnology.ru',
    phone: '+7 (905) 789-01-23',
    address: 'г. Нижний Новгород, ул. Гагарина, 12',
    company: 'ООО "Текстильные технологии"',
    createdAt: '2025-03-05'
  }
];

const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentClient, setCurrentClient] = useState<Client | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  // Заполнение данными
  useEffect(() => {
    // Имитация загрузки данных с сервера
    setTimeout(() => {
      setClients(mockClients);
      setFilteredClients(mockClients);
      setLoading(false);
    }, 500);
  }, []);

  // Функция поиска
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    
    const filtered = clients.filter(client => 
      client.name.toLowerCase().includes(query) || 
      client.email.toLowerCase().includes(query) || 
      client.company.toLowerCase().includes(query)
    );
    
    setFilteredClients(filtered);
  };

  // Функция для изменения режима просмотра
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
  };

  const handleAddClient = () => {
    setShowAddModal(true);
  };

  const handleEditClient = (client: Client) => {
    setCurrentClient(client);
    setShowEditModal(true);
  };

  const handleDeleteClient = (client: Client) => {
    setCurrentClient(client);
    setShowDeleteModal(true);
  };

  const saveClient = () => {
    setLoading(true);
    
    // Имитация задержки API запроса
    setTimeout(() => {
      if (showAddModal) {
        // Добавление нового клиента
        const id = Math.max(...clients.map(c => c.id)) + 1;
        const createdAt = new Date().toISOString().split('T')[0];
        const client = { ...currentClient, id, createdAt } as Client;
        setClients([...clients, client]);
      } else if (showEditModal && currentClient) {
        // Редактирование существующего клиента
        const updatedClients = clients.map(client => 
          client.id === currentClient.id ? { ...client, ...currentClient } : client
        );
        setClients(updatedClients);
      }
      
      setShowAddModal(false);
      setShowEditModal(false);
      setCurrentClient(null);
      setLoading(false);
    }, 500);
  };

  const confirmDelete = () => {
    setLoading(true);
    
    // Имитация задержки API запроса
    setTimeout(() => {
      if (currentClient) {
        const updatedClients = clients.filter(client => client.id !== currentClient.id);
        setClients(updatedClients);
      }
      
      setShowDeleteModal(false);
      setCurrentClient(null);
      setLoading(false);
    }, 500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (currentClient) {
      setCurrentClient({
        ...currentClient,
        [name]: value
      });
    }
  };

  // Рендерим клиентов в соответствии с выбранным режимом просмотра
  const renderClients = () => {
    if (loading) {
      return <div className="loading">Загрузка...</div>;
    }

    if (filteredClients.length === 0) {
      return <div className="no-data">Клиенты не найдены</div>;
    }

    switch (viewMode) {
      case 'card':
        return (
          <div className="card-view">
            {filteredClients.map(client => (
              <div key={client.id} className="card">
                <div className="card-header">
                  <h3 className="card-title">{client.name}</h3>
                  <p className="card-subtitle">{client.company}</p>
                </div>
                <div className="card-body">
                  <div className="card-info">
                    <p>
                      <FaEnvelope /> <a href={`mailto:${client.email}`}>{client.email}</a>
                    </p>
                    <p>
                      <FaPhone /> <a href={`tel:${client.phone}`}>{client.phone}</a>
                    </p>
                    <p className="card-address">{client.address}</p>
                  </div>
                </div>
                <div className="card-footer">
                  <button 
                    className="action-btn edit"
                    onClick={() => handleEditClient(client)}
                    title="Редактировать"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDeleteClient(client)}
                    title="Удалить"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      
      case 'list':
        return (
          <div className="list-view">
            {filteredClients.map(client => (
              <div key={client.id} className="list-item">
                <div className="item-content">
                  <div className="item-header">
                    <h3>{client.name}</h3>
                    <span className="company-badge">{client.company}</span>
                  </div>
                  <div className="item-details">
                    <p><FaEnvelope /> {client.email}</p>
                    <p><FaPhone /> {client.phone}</p>
                  </div>
                </div>
                <div className="item-actions">
                  <button 
                    className="action-btn edit"
                    onClick={() => handleEditClient(client)}
                    title="Редактировать"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDeleteClient(client)}
                    title="Удалить"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      
      case 'table':
      default:
        return (
          <table className="data-table">
            <thead>
              <tr>
                <th>Имя</th>
                <th>Компания</th>
                <th>Email</th>
                <th>Телефон</th>
                <th>Адрес</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map(client => (
                <tr key={client.id}>
                  <td>{client.name}</td>
                  <td>{client.company}</td>
                  <td>
                    <a href={`mailto:${client.email}`}>{client.email}</a>
                  </td>
                  <td>
                    <a href={`tel:${client.phone}`}>{client.phone}</a>
                  </td>
                  <td>{client.address}</td>
                  <td>
                    <div className="table-actions">
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditClient(client)}
                        title="Редактировать"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDeleteClient(client)}
                        title="Удалить"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="page-header-content">
          <div>
            <h1 className="page-heading">Клиенты</h1>
            <p className="page-text">Управление клиентской базой</p>
          </div>
          <div className="page-actions">
            <button className="btn btn-primary" onClick={handleAddClient}>
              <FaPlus /> <span>Добавить клиента</span>
            </button>
          </div>
        </div>
        
        <div className="filters-bar">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Поиск клиентов..."
              value={searchQuery}
              onChange={handleSearch}
              className="search-input"
            />
          </div>
          
          <ViewToggle currentView={viewMode} onChange={handleViewModeChange} />
        </div>
      </header>
      
      <div className="page-content">
        {renderClients()}
      </div>
      
      {/* Модальное окно добавления/редактирования клиента */}
      {(showAddModal || showEditModal) && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{showAddModal ? 'Добавить клиента' : 'Редактировать клиента'}</h2>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                }}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="name">Имя</label>
                <input 
                  type="text" 
                  id="name"
                  name="name"
                  value={currentClient?.name || ''}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="company">Компания</label>
                <input 
                  type="text" 
                  id="company"
                  name="company"
                  value={currentClient?.company || ''}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input 
                  type="email" 
                  id="email"
                  name="email"
                  value={currentClient?.email || ''}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Телефон</label>
                <input 
                  type="tel" 
                  id="phone"
                  name="phone"
                  value={currentClient?.phone || ''}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="address">Адрес</label>
                <input 
                  type="text" 
                  id="address"
                  name="address"
                  value={currentClient?.address || ''}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                }}
              >
                Отмена
              </button>
              <button 
                className="btn btn-primary"
                onClick={saveClient}
              >
                {showAddModal ? 'Добавить' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Модальное окно подтверждения удаления */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Подтверждение удаления</h2>
              <button 
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>Вы уверены, что хотите удалить клиента "{currentClient?.name}"?</p>
              <p>Это действие невозможно отменить.</p>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Отмена
              </button>
              <button 
                className="btn btn-danger"
                onClick={confirmDelete}
              >
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients; 