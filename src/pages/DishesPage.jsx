import { useState, useMemo } from 'react';
import {
  getDishes,
  addDish,
  updateDish,
  deleteDish,
  DISH_STATUS,
} from '../data/dishes';
import { getCategories as getCategoriesData } from '../data/categories';
import { DishPreviewModal } from '../components/DishPreviewModal';
import { DishFormModal } from '../components/DishFormModal';
import { ConfirmModal } from '../components/ConfirmModal';


const MAX_THUMBNAILS = 3;

export function DishesPage() {
  const [dishes, setDishes] = useState(getDishes());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [previewDish, setPreviewDish] = useState(null);
  const [formDish, setFormDish] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const categories = getCategoriesData();

  const refreshDishes = () => setDishes(getDishes());

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...dishes].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    if (q) {
      list = list.filter(
        (d) =>
          (d.name && d.name.toLowerCase().includes(q)) ||
          (d.description && d.description.toLowerCase().includes(q)) ||
          (Array.isArray(d.composition) &&
            d.composition.some((c) => c && String(c).toLowerCase().includes(q))) ||
          (d.categoryId &&
            categories.find((c) => c.id === d.categoryId)?.name?.toLowerCase().includes(q)) ||
          (d.subcategoryId &&
            categories
              .flatMap((c) => c.subcategories || [])
              .find((s) => s.id === d.subcategoryId)
              ?.name?.toLowerCase().includes(q))
      );
    }
    if (filterStatus) {
      list = list.filter((d) => d.status === filterStatus);
    }
    if (filterCategoryId) {
      list = list.filter((d) => d.categoryId === filterCategoryId);
    }
    return list;
  }, [dishes, searchQuery, filterStatus, filterCategoryId, categories]);

  const getCategoryName = (id) =>
    categories.find((c) => c.id === id)?.name ?? '—';
  const getSubcategoryName = (categoryId, subcategoryId) => {
    const cat = categories.find((c) => c.id === categoryId);
    const sub = cat?.subcategories?.find((s) => s.id === subcategoryId);
    return sub?.name ?? '—';
  };

  const formatPortions = (portions) => {
    if (!Array.isArray(portions) || portions.length === 0) return '—';
    return portions
      .filter((p) => p.name || p.price)
      .map((p) => (p.name ? `${p.name}: ${p.price ?? ''}` : p.price))
      .join('; ') || '—';
  };

  const handleSaveDish = (data) => {
    if (data.id) {
      const { id, createdAt, ...updates } = data;
      updateDish(id, updates);
    } else {
      const { id, createdAt, ...rest } = data;
      addDish(rest);
    }
    refreshDishes();
    setFormDish(null);
  };

  const handleDeleteConfirm = () => {
    if (deleteTarget?.id) {
      deleteDish(deleteTarget.id);
      refreshDishes();
      setDeleteTarget(null);
    }
  };

  const hasActiveFilters = filterStatus || filterCategoryId;

  return (
    <div className="dishes-page">
      <header className="dishes-header">
        <h1 className="dishes-title">Блюда</h1>
        <button
          type="button"
          className="btn-primary add-dish-btn"
          onClick={() => setFormDish({})}
        >
          + Добавить блюдо
        </button>
      </header>

      <div className="dishes-toolbar">
        <div className="search-wrap">
          <input
            type="text"
            className="search-input"
            placeholder="Поиск по названию, описанию, составу, категории..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filters-wrap">
          <select
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">Все статусы</option>
            <option value={DISH_STATUS.ACTIVE}>Активно</option>
            <option value={DISH_STATUS.INACTIVE}>Неактивно</option>
          </select>
          <select
            className="filter-select"
            value={filterCategoryId}
            onChange={(e) => setFilterCategoryId(e.target.value)}
          >
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-reset-filters"
              onClick={() => {
                setFilterStatus('');
                setFilterCategoryId('');
              }}
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      </div>

      <div className="dishes-table-wrap">
        <table className="dishes-table">
          <thead>
            <tr>
              <th>Фото</th>
              <th>Название</th>
              <th>Категория</th>
              <th>Подкатегория</th>
              <th>Порции и цены</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={7} className="dishes-empty">
                  {dishes.length === 0
                    ? 'Нет добавленных блюд. Нажмите «Добавить блюдо».'
                    : 'Нет результатов по поиску и фильтрам.'}
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((d) => (
                <tr key={d.id}>
                  <td>
                    <div
                      className="dish-thumbnails"
                      onClick={() => setPreviewDish(d)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setPreviewDish(d);
                        }
                      }}
                      aria-label={`Предпросмотр: ${d.name}`}
                    >
                      {(d.images?.length
                        ? d.images.slice(0, MAX_THUMBNAILS)
                        : [null]
                      ).map((src, i) => (
                        <div key={i} className="dish-thumb">
                          <img
                            src={src || "test"}
                            alt=""
                          />
                        </div>
                      ))}
                    </div>
                  </td>
                  <td>{d.name || '—'}</td>
                  <td>{getCategoryName(d.categoryId)}</td>
                  <td>{getSubcategoryName(d.categoryId, d.subcategoryId)}</td>
                  <td>{formatPortions(d.portions)}</td>
                  <td>
                    <span
                      className={`dish-status-badge status-${d.status || DISH_STATUS.ACTIVE}`}
                    >
                      {d.status === DISH_STATUS.ACTIVE ? 'Активно' : 'Неактивно'}
                    </span>
                  </td>
                  <td>
                    <div className="dish-actions">
                      <button
                        type="button"
                        className="action-btn edit-btn"
                        onClick={() => setFormDish(d)}
                        aria-label="Редактировать"
                        title="Редактировать"
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className="action-btn delete-btn"
                        onClick={() => setDeleteTarget(d)}
                        aria-label="Удалить"
                        title="Удалить"
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {previewDish && (
        <DishPreviewModal
          dish={previewDish}
          onClose={() => setPreviewDish(null)}
        />
      )}
      {formDish !== null && (
        <DishFormModal
          dish={formDish.id ? formDish : undefined}
          onSave={handleSaveDish}
          onCancel={() => setFormDish(null)}
        />
      )}
      {deleteTarget && (
        <ConfirmModal
          title="Удаление блюда"
          message={`Удалить блюдо «${deleteTarget.name}»? Категория останется, блюдо исчезнет из списка. Данные в прошлых заказах сохранятся.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
