import React, { useState, useEffect } from 'react';
import { FaSearch, FaEdit, FaTrash, FaPlus, FaFilter, FaFileExport, FaPrint, FaUser, FaCalendarAlt, FaCreditCard } from 'react-icons/fa';
import ViewToggle, { ViewMode } from '../components/ViewToggle';

// Интерфейсы данных
interface Sale {
  id: number;
  clientId: number;
  clientName: string;
  products: SaleProduct[];
  totalAmount: number;
  discount: number;
  finalAmount: number;
  status: 'new' | 'processing' | 'completed' | 'cancelled';
  paymentMethod: 'cash' | 'card' | 'transfer';
  date: string;
  notes?: string;
}

interface SaleProduct {
  id: number;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Client {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  available: number;
}

// Мок-данные
const mockClients: Client[] = [
  { id: 1, name: 'Иван Петров' },
  { id: 2, name: 'Анна Сидорова' },
  { id: 3, name: 'Сергей Иванов' },
  { id: 4, name: 'Мария Кузнецова' },
  { id: 5, name: 'Дмитрий Новиков' }
];

const mockProducts: Product[] = [
  { id: 1, name: 'Футболка хлопок', price: 1500, available: 50 },
  { id: 2, name: 'Джинсы классические', price: 3800, available: 30 },
  { id: 3, name: 'Куртка зимняя', price: 7500, available: 15 },
  { id: 4, name: 'Носки спортивные', price: 450, available: 100 },
  { id: 5, name: 'Платье вечернее', price: 5900, available: 20 }
];

const mockSales: Sale[] = [
  {
    id: 1,
    clientId: 1,
    clientName: 'Иван Петров',
    products: [
      { id: 1, name: 'Футболка хлопок', quantity: 3, unitPrice: 1500, totalPrice: 4500 },
      { id: 4, name: 'Носки спортивные', quantity: 5, unitPrice: 450, totalPrice: 2250 }
    ],
    totalAmount: 6750,
    discount: 500,
    finalAmount: 6250,
    status: 'completed',
    paymentMethod: 'card',
    date: '2025-02-20'
  },
  {
    id: 2,
    clientId: 2,
    clientName: 'Анна Сидорова',
    products: [
      { id: 2, name: 'Джинсы классические', quantity: 1, unitPrice: 3800, totalPrice: 3800 },
      { id: 5, name: 'Платье вечернее', quantity: 1, unitPrice: 5900, totalPrice: 5900 }
    ],
    totalAmount: 9700,
    discount: 1000,
    finalAmount: 8700,
    status: 'completed',
    paymentMethod: 'transfer',
    date: '2025-02-22'
  },
  {
    id: 3,
    clientId: 3,
    clientName: 'Сергей Иванов',
    products: [
      { id: 3, name: 'Куртка зимняя', quantity: 1, unitPrice: 7500, totalPrice: 7500 }
    ],
    totalAmount: 7500,
    discount: 0,
    finalAmount: 7500,
    status: 'processing',
    paymentMethod: 'cash',
    date: '2025-03-01'
  },
  {
    id: 4,
    clientId: 4,
    clientName: 'Мария Кузнецова',
    products: [
      { id: 1, name: 'Футболка хлопок', quantity: 2, unitPrice: 1500, totalPrice: 3000 },
      { id: 2, name: 'Джинсы классические', quantity: 1, unitPrice: 3800, totalPrice: 3800 },
      { id: 4, name: 'Носки спортивные', quantity: 3, unitPrice: 450, totalPrice: 1350 }
    ],
    totalAmount: 8150,
    discount: 800,
    finalAmount: 7350,
    status: 'new',
    paymentMethod: 'card',
    date: '2025-03-05'
  },
  {
    id: 5,
    clientId: 5,
    clientName: 'Дмитрий Новиков',
    products: [
      { id: 3, name: 'Куртка зимняя', quantity: 1, unitPrice: 7500, totalPrice: 7500 },
      { id: 4, name: 'Носки спортивные', quantity: 2, unitPrice: 450, totalPrice: 900 }
    ],
    totalAmount: 8400,
    discount: 400,
    finalAmount: 8000,
    status: 'cancelled',
    paymentMethod: 'transfer',
    date: '2025-03-10'
  }
];

// Компонент страницы продаж
const Sales: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>(mockSales);
  const [filteredSales, setFilteredSales] = useState<Sale[]>(mockSales);
  const [clients] = useState<Client[]>(mockClients);
  const [products] = useState<Product[]>(mockProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  // Новая продажа с начальными значениями
  const [newSale, setNewSale] = useState<Partial<Sale>>({
    clientId: 0,
    products: [],
    totalAmount: 0,
    discount: 0,
    finalAmount: 0,
    status: 'new',
    paymentMethod: 'cash',
    date: new Date().toISOString().split('T')[0]
  });

  // Временный массив для выбранных продуктов
  const [selectedProducts, setSelectedProducts] = useState<Array<SaleProduct & {productId: number}>>([]);
  const [currentProduct, setCurrentProduct] = useState({
    productId: 0,
    quantity: 1
  });

  // Фильтрация продаж по статусу и поисковому запросу
  useEffect(() => {
    let filtered = sales;
    
    // Фильтрация по статусу
    if (statusFilter !== 'all') {
      filtered = filtered.filter(sale => sale.status === statusFilter);
    }
    
    // Фильтрация по поисковому запросу
    if (searchQuery) {
      filtered = filtered.filter(sale => 
        sale.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sale.id.toString().includes(searchQuery) ||
        sale.products.some(product => 
          product.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
    
    setFilteredSales(filtered);
  }, [sales, statusFilter, searchQuery]);

  // Обработчики событий
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  const handleAddSale = () => {
    setSelectedProducts([]);
    setNewSale({
      clientId: 0,
      products: [],
      totalAmount: 0,
      discount: 0,
      finalAmount: 0,
      status: 'new',
      paymentMethod: 'cash',
      date: new Date().toISOString().split('T')[0]
    });
    setShowAddModal(true);
  };

  const handleEditSale = (sale: Sale) => {
    setSelectedSale(sale);
    setNewSale({...sale});
    // Преобразуем продукты продажи в формат отображения
    const productItems = sale.products.map(p => ({
      ...p,
      productId: p.id
    }));
    setSelectedProducts(productItems);
    setShowEditModal(true);
  };

  const handleDeleteSale = (sale: Sale) => {
    setSelectedSale(sale);
    setShowDeleteModal(true);
  };

  const handleViewSaleDetails = (sale: Sale) => {
    setSelectedSale(sale);
    setShowDetailsModal(true);
  };

  const confirmDelete = () => {
    setLoading(true);
    
    // Имитация API запроса
    setTimeout(() => {
      if (selectedSale) {
        const updatedSales = sales.filter(sale => sale.id !== selectedSale.id);
        setSales(updatedSales);
      }
      
      setShowDeleteModal(false);
      setSelectedSale(null);
      setLoading(false);
    }, 500);
  };

  // Обработчики изменения формы
  const handleSaleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewSale(prev => ({ ...prev, [name]: value }));
  };

  const handleAddProduct = () => {
    if (currentProduct.productId === 0 || currentProduct.quantity <= 0) return;
    
    const product = products.find(p => p.id === Number(currentProduct.productId));
    if (!product) return;
    
    const unitPrice = product.price;
    const totalPrice = unitPrice * currentProduct.quantity;
    
    const newProduct = {
      productId: product.id,
      id: product.id,
      name: product.name,
      quantity: currentProduct.quantity,
      unitPrice,
      totalPrice
    };
    
    setSelectedProducts(prev => [...prev, newProduct]);
    
    // Обновляем общую сумму и финальную сумму
    const newTotalAmount = (newSale.totalAmount || 0) + totalPrice;
    setNewSale(prev => ({
      ...prev,
      totalAmount: newTotalAmount,
      finalAmount: newTotalAmount - (prev.discount || 0)
    }));
    
    // Сбрасываем текущий выбор
    setCurrentProduct({
      productId: 0,
      quantity: 1
    });
  };
  
  const handleRemoveProduct = (index: number) => {
    const removedProduct = selectedProducts[index];
    const updatedProducts = selectedProducts.filter((_, i) => i !== index);
    setSelectedProducts(updatedProducts);
    
    // Обновляем общую сумму и финальную сумму
    const newTotalAmount = (newSale.totalAmount || 0) - removedProduct.totalPrice;
    setNewSale(prev => ({
      ...prev,
      totalAmount: newTotalAmount,
      finalAmount: newTotalAmount - (prev.discount || 0)
    }));
  };
  
  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const discount = Number(e.target.value) || 0;
    const totalAmount = newSale.totalAmount || 0;
    const finalAmount = totalAmount - discount;
    
    setNewSale(prev => ({
      ...prev,
      discount,
      finalAmount
    }));
  };
  
  const handleCurrentProductChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setCurrentProduct(prev => ({
      ...prev,
      [name]: name === 'productId' ? Number(value) : Number(value)
    }));
  };

  const saveSale = () => {
    if (!newSale.clientId || selectedProducts.length === 0) {
      alert('Заполните обязательные поля: выберите клиента и добавьте продукты');
      return;
    }
    
    setLoading(true);
    
    // Имитация API запроса
    setTimeout(() => {
      const selectedClient = clients.find(c => c.id === Number(newSale.clientId));
      
      if (selectedClient) {
        const updatedSale: Sale = {
          id: selectedSale ? selectedSale.id : Math.max(...sales.map(s => s.id)) + 1,
          clientId: Number(newSale.clientId),
          clientName: selectedClient.name,
          products: selectedProducts.map(p => ({
            id: p.id,
            name: p.name,
            quantity: p.quantity,
            unitPrice: p.unitPrice,
            totalPrice: p.totalPrice
          })),
          totalAmount: newSale.totalAmount || 0,
          discount: newSale.discount || 0,
          finalAmount: newSale.finalAmount || 0,
          status: (newSale.status as 'new' | 'processing' | 'completed' | 'cancelled') || 'new',
          paymentMethod: (newSale.paymentMethod as 'cash' | 'card' | 'transfer') || 'cash',
          date: newSale.date || new Date().toISOString().split('T')[0],
          notes: newSale.notes
        };
        
        if (showAddModal) {
          setSales(prev => [...prev, updatedSale]);
        } else if (showEditModal) {
          setSales(prev => prev.map(sale => 
            sale.id === updatedSale.id ? updatedSale : sale
          ));
        }
      }
      
      setShowAddModal(false);
      setShowEditModal(false);
      setSelectedSale(null);
      setLoading(false);
    }, 500);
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

  // Функция для отображения метода оплаты в читаемом виде
  const getPaymentMethodText = (method: string) => {
    switch(method) {
      case 'cash': return 'Наличные';
      case 'card': return 'Карта';
      case 'transfer': return 'Перевод';
      default: return method;
    }
  };

  // Функция для отображения класса в зависимости от статуса
  const getStatusClass = (status: string) => {
    switch(status) {
      case 'new': return 'status-new';
      case 'processing': return 'status-processing';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  // Функция для изменения режима просмотра
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
  };

  // Рендеринг продаж в соответствии с выбранным режимом просмотра
  const renderSales = () => {
    if (loading) {
      return <div className="loading">Загрузка...</div>;
    }

    if (filteredSales.length === 0) {
      return <div className="no-data">Продажи не найдены</div>;
    }

    switch (viewMode) {
      case 'card':
        return (
          <div className="card-view">
            {filteredSales.map(sale => (
              <div key={sale.id} className="card sale-card">
                <div className="card-header">
                  <div className="card-title-container">
                    <h3 className="card-title">Заказ #{sale.id}</h3>
                    <span className={`status-badge ${getStatusClass(sale.status)}`}>
                      {getStatusText(sale.status)}
                    </span>
                  </div>
                  <p className="card-subtitle">{sale.date}</p>
                </div>
                <div className="card-body">
                  <div className="card-info">
                    <p><FaUser /> Клиент: {sale.clientName}</p>
                    <p><FaCreditCard /> Способ оплаты: {getPaymentMethodText(sale.paymentMethod)}</p>
                    <p><strong>Сумма:</strong> {sale.finalAmount.toLocaleString('ru-RU')} ₽</p>
                    <p><strong>Товары:</strong> {sale.products.length}</p>
                  </div>
                </div>
                <div className="card-footer">
                  <button 
                    className="action-btn view"
                    onClick={() => handleViewSaleDetails(sale)}
                    title="Просмотреть детали"
                  >
                    Детали
                  </button>
                  <button 
                    className="action-btn edit"
                    onClick={() => handleEditSale(sale)}
                    title="Редактировать"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDeleteSale(sale)}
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
            {filteredSales.map(sale => (
              <div key={sale.id} className="list-item">
                <div className="item-content">
                  <div className="item-header">
                    <div className="d-flex align-items-center">
                      <h3>Заказ #{sale.id}</h3>
                      <span className={`status-badge ${getStatusClass(sale.status)} ml-3`}>
                        {getStatusText(sale.status)}
                      </span>
                    </div>
                    <div className="item-date">
                      <FaCalendarAlt /> {sale.date}
                    </div>
                  </div>
                  <div className="item-details">
                    <div className="detail-row">
                      <span className="detail-label">Клиент:</span>
                      <span className="detail-value">{sale.clientName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Сумма:</span>
                      <span className="detail-value">{sale.finalAmount.toLocaleString('ru-RU')} ₽</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Способ оплаты:</span>
                      <span className="detail-value">{getPaymentMethodText(sale.paymentMethod)}</span>
                    </div>
                  </div>
                </div>
                <div className="item-actions">
                  <button 
                    className="action-btn view"
                    onClick={() => handleViewSaleDetails(sale)}
                    title="Просмотреть детали"
                  >
                    Детали
                  </button>
                  <button 
                    className="action-btn edit"
                    onClick={() => handleEditSale(sale)}
                    title="Редактировать"
                  >
                    <FaEdit />
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDeleteSale(sale)}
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
                <th>№</th>
                <th>Клиент</th>
                <th>Дата</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th>Способ оплаты</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map(sale => (
                <tr key={sale.id}>
                  <td>#{sale.id}</td>
                  <td>{sale.clientName}</td>
                  <td>{sale.date}</td>
                  <td>{sale.finalAmount.toLocaleString('ru-RU')} ₽</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(sale.status)}`}>
                      {getStatusText(sale.status)}
                    </span>
                  </td>
                  <td>{getPaymentMethodText(sale.paymentMethod)}</td>
                  <td>
                    <div className="table-actions">
                      <button 
                        className="action-btn view"
                        onClick={() => handleViewSaleDetails(sale)}
                        title="Просмотреть детали"
                      >
                        Детали
                      </button>
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditSale(sale)}
                        title="Редактировать"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="action-btn delete"
                        onClick={() => handleDeleteSale(sale)}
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
            <h1 className="page-heading">Продажи</h1>
            <p className="page-text">Управление продажами и заказами</p>
          </div>
          <div className="page-actions">
            <button className="btn btn-primary" onClick={handleAddSale}>
              <FaPlus /> <span>Новая продажа</span>
            </button>
            <button className="btn btn-secondary">
              <FaFileExport /> <span>Экспорт</span>
            </button>
            <button className="btn btn-secondary">
              <FaPrint /> <span>Печать</span>
            </button>
          </div>
        </div>
        
        <div className="filters-bar">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Поиск продаж..."
              value={searchQuery}
              onChange={handleSearch}
              className="search-input"
            />
          </div>
          
          <div className="filter-container">
            <select 
              value={statusFilter} 
              onChange={handleStatusFilterChange}
              className="filter-select"
            >
              <option value="all">Все статусы</option>
              <option value="new">Новые</option>
              <option value="processing">В обработке</option>
              <option value="completed">Завершенные</option>
              <option value="cancelled">Отмененные</option>
            </select>
          </div>
          
          <ViewToggle currentView={viewMode} onChange={handleViewModeChange} />
        </div>
      </header>
      
      <div className="page-content">
        {renderSales()}
      </div>
      
      {/* Модальные окна */}
      {(showAddModal || showEditModal) && (
        <div className="modal-backdrop">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h2 className="modal-title">
                {showAddModal ? 'Новая продажа' : 'Редактирование продажи'}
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
                <label htmlFor="clientId" className="form-label">Клиент</label>
                <select
                  id="clientId"
                  name="clientId"
                  className="form-control"
                  value={newSale.clientId || ''}
                  onChange={handleSaleInputChange}
                  required
                >
                  <option value="">Выберите клиента</option>
                  {clients.map(client => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="date" className="form-label">Дата</label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  className="form-control"
                  value={newSale.date || ''}
                  onChange={handleSaleInputChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="status" className="form-label">Статус</label>
                  <select
                    id="status"
                    name="status"
                    className="form-control"
                    value={newSale.status || 'new'}
                    onChange={handleSaleInputChange}
                    required
                  >
                    <option value="new">Новый</option>
                    <option value="processing">В обработке</option>
                    <option value="completed">Завершен</option>
                    <option value="cancelled">Отменен</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="paymentMethod" className="form-label">Метод оплаты</label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    className="form-control"
                    value={newSale.paymentMethod || 'cash'}
                    onChange={handleSaleInputChange}
                    required
                  >
                    <option value="cash">Наличные</option>
                    <option value="card">Карта</option>
                    <option value="transfer">Перевод</option>
                  </select>
                </div>
              </div>

              <div className="section-title">Товары</div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="productId" className="form-label">Товар</label>
                  <select
                    id="productId"
                    name="productId"
                    className="form-control"
                    value={currentProduct.productId || ''}
                    onChange={handleCurrentProductChange}
                  >
                    <option value="">Выберите товар</option>
                    {products.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name} - {product.price.toLocaleString('ru-RU')} ₽
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="quantity" className="form-label">Количество</label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    className="form-control"
                    value={currentProduct.quantity || 1}
                    onChange={handleCurrentProductChange}
                    min="1"
                  />
                </div>

                <div className="form-group form-group-button">
                  <button 
                    className="btn btn-primary"
                    onClick={handleAddProduct}
                    disabled={!currentProduct.productId}
                  >
                    Добавить товар
                  </button>
                </div>
              </div>

              <div className="product-list">
                {selectedProducts.length > 0 ? (
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Товар</th>
                        <th>Цена</th>
                        <th>Кол-во</th>
                        <th>Сумма</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedProducts.map((product, index) => (
                        <tr key={index}>
                          <td>{product.name}</td>
                          <td>{product.unitPrice.toLocaleString('ru-RU')} ₽</td>
                          <td>{product.quantity}</td>
                          <td>{product.totalPrice.toLocaleString('ru-RU')} ₽</td>
                          <td>
                            <button 
                              className="action-btn delete"
                              onClick={() => handleRemoveProduct(index)}
                              title="Удалить"
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="empty-list">Нет выбранных товаров</div>
                )}
              </div>

              <div className="form-row summary-row">
                <div className="form-group">
                  <label htmlFor="totalAmount" className="form-label">Итого</label>
                  <input
                    type="text"
                    id="totalAmount"
                    name="totalAmount"
                    className="form-control"
                    value={(newSale.totalAmount || 0).toLocaleString('ru-RU') + ' ₽'}
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="discount" className="form-label">Скидка</label>
                  <input
                    type="number"
                    id="discount"
                    name="discount"
                    className="form-control"
                    value={newSale.discount || 0}
                    onChange={handleDiscountChange}
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="finalAmount" className="form-label">К оплате</label>
                  <input
                    type="text"
                    id="finalAmount"
                    name="finalAmount"
                    className="form-control"
                    value={(newSale.finalAmount || 0).toLocaleString('ru-RU') + ' ₽'}
                    readOnly
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="notes" className="form-label">Примечания</label>
                <textarea
                  id="notes"
                  name="notes"
                  className="form-control"
                  value={newSale.notes || ''}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => 
                    setNewSale(prev => ({ ...prev, notes: e.target.value }))
                  }
                  rows={3}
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
                onClick={saveSale}
                disabled={loading}
              >
                {loading ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDetailsModal && selectedSale && (
        <div className="modal-backdrop">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h2 className="modal-title">
                Детали заказа №{selectedSale.id}
              </h2>
              <button 
                className="modal-close"
                onClick={() => setShowDetailsModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <div className="detail-label">Клиент:</div>
                <div className="detail-value">{selectedSale.clientName}</div>
              </div>
              <div className="detail-row">
                <div className="detail-label">Дата:</div>
                <div className="detail-value">{new Date(selectedSale.date).toLocaleDateString('ru-RU')}</div>
              </div>
              <div className="detail-row">
                <div className="detail-label">Статус:</div>
                <div className="detail-value">
                  <span className={`status-badge ${getStatusClass(selectedSale.status)}`}>
                    {getStatusText(selectedSale.status)}
                  </span>
                </div>
              </div>
              <div className="detail-row">
                <div className="detail-label">Метод оплаты:</div>
                <div className="detail-value">{getPaymentMethodText(selectedSale.paymentMethod)}</div>
              </div>

              <div className="section-title">Товары</div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Товар</th>
                    <th>Цена за ед.</th>
                    <th>Кол-во</th>
                    <th>Сумма</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSale.products.map((product, index) => (
                    <tr key={index}>
                      <td>{product.name}</td>
                      <td>{product.unitPrice.toLocaleString('ru-RU')} ₽</td>
                      <td>{product.quantity}</td>
                      <td>{product.totalPrice.toLocaleString('ru-RU')} ₽</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="summary-details">
                <div className="detail-row">
                  <div className="detail-label">Итого:</div>
                  <div className="detail-value">{selectedSale.totalAmount.toLocaleString('ru-RU')} ₽</div>
                </div>
                <div className="detail-row">
                  <div className="detail-label">Скидка:</div>
                  <div className="detail-value">{selectedSale.discount.toLocaleString('ru-RU')} ₽</div>
                </div>
                <div className="detail-row total">
                  <div className="detail-label">К оплате:</div>
                  <div className="detail-value">{selectedSale.finalAmount.toLocaleString('ru-RU')} ₽</div>
                </div>
              </div>

              {selectedSale.notes && (
                <div className="notes-section">
                  <div className="section-title">Примечания</div>
                  <div className="notes-content">{selectedSale.notes}</div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary btn-icon"
                onClick={() => setShowDetailsModal(false)}
              >
                Закрыть
              </button>
              <button 
                className="btn btn-primary btn-icon"
                onClick={() => {
                  setShowDetailsModal(false);
                  handleEditSale(selectedSale);
                }}
              >
                <FaEdit /> Редактировать
              </button>
              <button 
                className="btn btn-primary btn-icon"
              >
                <FaPrint /> Печать
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && selectedSale && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Удаление продажи</h2>
              <button 
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>Вы действительно хотите удалить продажу №{selectedSale.id}?</p>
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

export default Sales; 