import React, { useState, useEffect } from 'react';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaUserShield, FaUserLock, FaUserCheck } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { User, UserRole, UserStatus } from '../types';

// Заглушечные данные пользователей
const mockUsers: User[] = [
  {
    id: 1,
    name: 'Администратор',
    email: 'admin@example.com',
    role: 'admin',
    status: 'active',
    lastLogin: '2025-03-15 15:30:00',
    createdAt: '2025-01-01',
    permissions: ['all']
  },
  {
    id: 2,
    name: 'Иван Менеджеров',
    email: 'ivan@example.com',
    role: 'manager',
    status: 'active',
    lastLogin: '2025-03-14 09:15:00',
    createdAt: '2025-01-15',
    permissions: ['clients.view', 'clients.edit', 'sales.view', 'sales.edit']
  },
  {
    id: 3,
    name: 'Анна Петрова',
    email: 'anna@example.com',
    role: 'manager',
    status: 'active',
    lastLogin: '2025-03-10 14:22:00',
    createdAt: '2025-02-01',
    permissions: ['clients.view', 'sales.view', 'sales.edit']
  },
  {
    id: 4,
    name: 'Сергей Сидоров',
    email: 'sergey@example.com',
    role: 'user',
    status: 'active',
    lastLogin: '2025-03-05 11:45:00',
    createdAt: '2025-02-20',
    permissions: ['clients.view', 'sales.view']
  },
  {
    id: 5,
    name: 'Мария Иванова',
    email: 'maria@example.com',
    role: 'user',
    status: 'inactive',
    createdAt: '2025-03-01',
    permissions: ['clients.view']
  }
];

// Список доступных разрешений
const availablePermissions = [
  { id: 'clients.view', name: 'Просмотр клиентов' },
  { id: 'clients.edit', name: 'Редактирование клиентов' },
  { id: 'clients.delete', name: 'Удаление клиентов' },
  { id: 'sales.view', name: 'Просмотр продаж' },
  { id: 'sales.edit', name: 'Редактирование продаж' },
  { id: 'sales.delete', name: 'Удаление продаж' },
  { id: 'reports.view', name: 'Просмотр отчетов' },
  { id: 'users.view', name: 'Просмотр пользователей' },
  { id: 'users.edit', name: 'Управление пользователями' }
];

const Users: React.FC = () => {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [filteredUsers, setFilteredUsers] = useState<User[]>(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  // Новый пользователь с начальными значениями
  const [newUser, setNewUser] = useState<Partial<User>>({
    name: '',
    email: '',
    role: 'user',
    status: 'active',
    permissions: []
  });

  // Фильтрация пользователей
  useEffect(() => {
    let filtered = users;
    
    // Фильтр по роли
    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }
    
    // Фильтр по статусу
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }
    
    // Фильтр по поисковому запросу
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredUsers(filtered);
  }, [users, roleFilter, statusFilter, searchTerm]);

  // Обработчики
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleRoleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoleFilter(e.target.value);
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  const handleAddUser = () => {
    setNewUser({
      name: '',
      email: '',
      role: 'user',
      status: 'active',
      permissions: []
    });
    setShowAddModal(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setNewUser({...user});
    setShowEditModal(true);
  };

  const handleDeleteUser = (user: User) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleManagePermissions = (user: User) => {
    setSelectedUser(user);
    setNewUser({...user});
    setShowPermissionsModal(true);
  };

  const handleActivateUser = (user: User) => {
    setLoading(true);
    
    // Имитация API запроса
    setTimeout(() => {
      const updatedUsers = users.map(u => 
        u.id === user.id ? { ...u, status: 'active' as UserStatus } : u
      );
      setUsers(updatedUsers);
      setLoading(false);
    }, 500);
  };

  const handleDeactivateUser = (user: User) => {
    setLoading(true);
    
    // Имитация API запроса
    setTimeout(() => {
      const updatedUsers = users.map(u => 
        u.id === user.id ? { ...u, status: 'inactive' as UserStatus } : u
      );
      setUsers(updatedUsers);
      setLoading(false);
    }, 500);
  };

  const confirmDelete = () => {
    setLoading(true);
    
    // Имитация API запроса
    setTimeout(() => {
      if (selectedUser) {
        const updatedUsers = users.filter(user => user.id !== selectedUser.id);
        setUsers(updatedUsers);
      }
      
      setShowDeleteModal(false);
      setSelectedUser(null);
      setLoading(false);
    }, 500);
  };

  // Обработчики формы
  const handleUserInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewUser(prev => ({ ...prev, [name]: value }));
  };

  const handlePermissionChange = (permission: string) => {
    const currentPermissions = newUser.permissions || [];
    let updatedPermissions: string[];
    
    if (currentPermissions.includes(permission)) {
      // Удаляем разрешение, если оно уже есть
      updatedPermissions = currentPermissions.filter(p => p !== permission);
    } else {
      // Добавляем разрешение
      updatedPermissions = [...currentPermissions, permission];
    }
    
    setNewUser(prev => ({
      ...prev,
      permissions: updatedPermissions
    }));
  };

  const saveUser = () => {
    if (!newUser.name || !newUser.email) {
      alert('Заполните обязательные поля: имя и email');
      return;
    }
    
    setLoading(true);
    
    // Имитация API запроса
    setTimeout(() => {
      const createdAt = new Date().toISOString().split('T')[0];
      
      const updatedUser: User = {
        id: selectedUser ? selectedUser.id : Math.max(...users.map(u => u.id)) + 1,
        name: newUser.name || '',
        email: newUser.email || '',
        role: (newUser.role as 'admin' | 'manager' | 'user') || 'user',
        status: (newUser.status as 'active' | 'inactive') || 'active',
        lastLogin: selectedUser?.lastLogin,
        createdAt: selectedUser ? selectedUser.createdAt : createdAt,
        permissions: newUser.permissions || []
      };
      
      if (showAddModal) {
        setUsers(prev => [...prev, updatedUser]);
      } else if (showEditModal || showPermissionsModal) {
        setUsers(prev => prev.map(user => 
          user.id === updatedUser.id ? updatedUser : user
        ));
      }
      
      setShowAddModal(false);
      setShowEditModal(false);
      setShowPermissionsModal(false);
      setSelectedUser(null);
      setLoading(false);
    }, 500);
  };

  // Функции для отображения текста статуса и роли
  const getRoleText = (role: string) => {
    switch(role) {
      case 'admin': return 'Администратор';
      case 'manager': return 'Менеджер';
      case 'user': return 'Пользователь';
      default: return role;
    }
  };

  const getStatusText = (status: UserStatus | undefined) => {
    if (!status) return 'Неизвестно';
    switch(status) {
      case 'active': return 'Активен';
      case 'inactive': return 'Неактивен';
      default: return status;
    }
  };

  const getStatusClass = (status: UserStatus | undefined) => {
    if (!status) return '';
    switch(status) {
      case 'active': return 'status-active';
      case 'inactive': return 'status-inactive';
      default: return '';
    }
  };

  // Проверка на администратора
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div>
      <header className="page-header">
        <h1 className="page-heading">Пользователи</h1>
        <p className="page-text">Управление пользователями и правами доступа</p>
      </header>

      <div className="search-filters">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Поиск по имени или email..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div className="filter-container">
          <select 
            className="filter-select"
            value={roleFilter}
            onChange={handleRoleFilterChange}
          >
            <option value="all">Все роли</option>
            <option value="admin">Администраторы</option>
            <option value="manager">Менеджеры</option>
            <option value="user">Пользователи</option>
          </select>
          <select 
            className="filter-select"
            value={statusFilter}
            onChange={handleStatusFilterChange}
          >
            <option value="all">Любой статус</option>
            <option value="active">Активные</option>
            <option value="inactive">Неактивные</option>
          </select>
          {isAdmin && (
            <button 
              className="btn btn-primary btn-icon"
              onClick={handleAddUser}
            >
              <FaPlus /> Добавить пользователя
            </button>
          )}
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Имя</th>
              <th>Email</th>
              <th>Роль</th>
              <th>Статус</th>
              <th>Последний вход</th>
              <th>Дата создания</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{getRoleText(user.role)}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(user.status)}`}>
                      {getStatusText(user.status)}
                    </span>
                  </td>
                  <td>{user.lastLogin ? new Date(user.lastLogin).toLocaleString('ru-RU') : 'Нет данных'}</td>
                  <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString('ru-RU') : 'Нет данных'}</td>
                  <td>
                    <div className="table-actions">
                      {isAdmin && (
                        <>
                          <button 
                            className="action-btn edit"
                            onClick={() => handleEditUser(user)}
                            title="Редактировать"
                          >
                            <FaEdit />
                          </button>
                          <button 
                            className="action-btn permission"
                            onClick={() => handleManagePermissions(user)}
                            title="Права доступа"
                          >
                            <FaUserShield />
                          </button>
                          {user.status === 'active' ? (
                            <button 
                              className="action-btn deactivate"
                              onClick={() => handleDeactivateUser(user)}
                              title="Деактивировать"
                              disabled={user.id === currentUser?.id}
                            >
                              <FaUserLock />
                            </button>
                          ) : (
                            <button 
                              className="action-btn activate"
                              onClick={() => handleActivateUser(user)}
                              title="Активировать"
                            >
                              <FaUserCheck />
                            </button>
                          )}
                          <button 
                            className="action-btn delete"
                            onClick={() => handleDeleteUser(user)}
                            title="Удалить"
                            disabled={user.id === currentUser?.id}
                          >
                            <FaTrash />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center' }}>
                  Пользователи не найдены
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Модальное окно добавления/редактирования пользователя */}
      {(showAddModal || showEditModal) && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">
                {showAddModal ? 'Добавление пользователя' : 'Редактирование пользователя'}
              </h2>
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
                <label htmlFor="name" className="form-label">Имя</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-control"
                  value={newUser.name || ''}
                  onChange={handleUserInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-control"
                  value={newUser.email || ''}
                  onChange={handleUserInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="role" className="form-label">Роль</label>
                <select
                  id="role"
                  name="role"
                  className="form-control"
                  value={newUser.role || 'user'}
                  onChange={handleUserInputChange}
                  required
                >
                  <option value="user">Пользователь</option>
                  <option value="manager">Менеджер</option>
                  <option value="admin">Администратор</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="status" className="form-label">Статус</label>
                <select
                  id="status"
                  name="status"
                  className="form-control"
                  value={newUser.status || 'active'}
                  onChange={handleUserInputChange}
                  required
                >
                  <option value="active">Активен</option>
                  <option value="inactive">Неактивен</option>
                </select>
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
                onClick={saveUser}
                disabled={loading}
              >
                {loading ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно управления правами */}
      {showPermissionsModal && selectedUser && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">
                Права доступа - {selectedUser.name}
              </h2>
              <button 
                className="modal-close"
                onClick={() => setShowPermissionsModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p className="permission-info">
                Выберите разрешения для пользователя с ролью <strong>{getRoleText(selectedUser.role)}</strong>
              </p>
              
              {selectedUser.role === 'admin' ? (
                <div className="admin-permissions-notice">
                  Администратор имеет полный доступ ко всем функциям системы
                </div>
              ) : (
                <div className="permissions-list">
                  {availablePermissions.map(permission => (
                    <div key={permission.id} className="permission-item">
                      <label className="permission-label">
                        <input
                          type="checkbox"
                          checked={(newUser.permissions || []).includes(permission.id)}
                          onChange={() => handlePermissionChange(permission.id)}
                          disabled={selectedUser.role === 'admin'}
                          className="permission-checkbox"
                        />
                        <span>{permission.name}</span>
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowPermissionsModal(false)}
              >
                Отмена
              </button>
              <button 
                className="btn btn-primary"
                onClick={saveUser}
                disabled={loading || selectedUser.role === 'admin'}
              >
                {loading ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно подтверждения удаления */}
      {showDeleteModal && selectedUser && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Удаление пользователя</h2>
              <button 
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>Вы действительно хотите удалить пользователя {selectedUser.name}?</p>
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
                disabled={loading}
              >
                {loading ? 'Удаление...' : 'Удалить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users; 