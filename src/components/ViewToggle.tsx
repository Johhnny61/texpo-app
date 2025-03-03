import React from 'react';
import { FaList, FaTable, FaThLarge } from 'react-icons/fa';

export type ViewMode = 'card' | 'list' | 'table';

interface ViewToggleProps {
  currentView: ViewMode;
  onChange: (viewMode: ViewMode) => void;
}

const ViewToggle: React.FC<ViewToggleProps> = ({ currentView, onChange }) => {
  return (
    <div className="view-toggle">
      <button 
        className={`view-toggle-btn ${currentView === 'card' ? 'active' : ''}`}
        onClick={() => onChange('card')}
        title="Вид карточек"
      >
        <FaThLarge /> <span className="d-none d-md-inline">Карточки</span>
      </button>
      <button 
        className={`view-toggle-btn ${currentView === 'list' ? 'active' : ''}`}
        onClick={() => onChange('list')}
        title="Вид списка"
      >
        <FaList /> <span className="d-none d-md-inline">Список</span>
      </button>
      <button 
        className={`view-toggle-btn ${currentView === 'table' ? 'active' : ''}`}
        onClick={() => onChange('table')}
        title="Табличный вид"
      >
        <FaTable /> <span className="d-none d-md-inline">Таблица</span>
      </button>
    </div>
  );
};

export default ViewToggle; 