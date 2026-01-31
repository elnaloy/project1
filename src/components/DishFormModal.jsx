import { useState, useEffect } from 'react';
import { getCategories, getSubcategoriesByCategoryId } from '../data/categories';
import { DISH_STATUS } from '../data/dishes';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect fill="%23e2e8f0" width="80" height="60"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="10"%3E+%3C/text%3E%3C/svg%3E';

const emptyDish = {
  name: '',
  categoryId: '',
  subcategoryId: '',
  images: [],
  description: '',
  composition: [],
  portions: [{ name: '', price: '' }],
  status: DISH_STATUS.ACTIVE,
};

export function DishFormModal({ dish, onSave, onCancel }) {
  const isEdit = !!dish?.id;
  const initialForm = dish?.id ? { ...dish } : { ...emptyDish };
  const [form, setForm] = useState(initialForm);
  const [compositionText, setCompositionText] = useState(
    dish?.id && Array.isArray(dish?.composition)
      ? dish.composition.join('\n')
      : ''
  );
  const categories = getCategories();
  const subcategories = getSubcategoriesByCategoryId(form.categoryId);

  useEffect(() => {
    if (form.categoryId && form.subcategoryId) {
      const valid = subcategories.some((s) => s.id === form.subcategoryId);
      if (!valid) setForm((prev) => ({ ...prev, subcategoryId: '' }));
    }
  }, [form.categoryId, form.subcategoryId, subcategories]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePortionChange = (index, field, value) => {
    setForm((prev) => {
      const portions = [...(prev.portions || [])];
      if (!portions[index]) portions[index] = { name: '', price: '' };
      portions[index] = { ...portions[index], [field]: value };
      return { ...prev, portions };
    });
  };

  const addPortion = () => {
    setForm((prev) => ({
      ...prev,
      portions: [...(prev.portions || []), { name: '', price: '' }],
    }));
  };

  const removePortion = (index) => {
    setForm((prev) => {
      const portions = [...(prev.portions || [])];
      portions.splice(index, 1);
      if (portions.length === 0) portions.push({ name: '', price: '' });
      return { ...prev, portions };
    });
  };

  const handleImageAdd = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        images: [...(prev.images || []).slice(0, 3), reader.result],
      }));
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (index) => {
    setForm((prev) => {
      const images = [...(prev.images || [])];
      images.splice(index, 1);
      return { ...prev, images };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const composition = compositionText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const portions = (form.portions || []).filter(
      (p) => p.name?.trim() || String(p.price ?? '').trim()
    );
    if (portions.length === 0) portions.push({ name: '', price: '' });
    onSave({
      ...form,
      composition,
      portions,
    });
  };

  const images = form.images || [];
  const portions = form.portions?.length ? form.portions : [{ name: '', price: '' }];

  return (
    <div
      className="modal-overlay"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="modal-content dish-form-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onCancel}
          aria-label="Закрыть"
        >
          ×
        </button>
        <h2 className="dish-form-title">
          {isEdit ? 'Редактирование блюда' : 'Добавление блюда'}
        </h2>
        <form onSubmit={handleSubmit} className="dish-form">
          <div className="form-group">
            <label htmlFor="dish-name">Название блюда *</label>
            <input
              id="dish-name"
              type="text"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
              placeholder="Введите название"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dish-category">Категория *</label>
              <select
                id="dish-category"
                value={form.categoryId}
                onChange={(e) =>
                  handleChange('categoryId', e.target.value)
                }
                required
              >
                <option value="">Выберите категорию</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="dish-subcategory">Подкатегория *</label>
              <select
                id="dish-subcategory"
                value={form.subcategoryId}
                onChange={(e) => handleChange('subcategoryId', e.target.value)}
                required
                disabled={!form.categoryId}
              >
                <option value="">Выберите подкатегорию</option>
                {subcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Изображения (макс. 3)</label>
            <div className="dish-form-images">
              {images.slice(0, 3).map((src, i) => (
                <div key={i} className="dish-form-image-item">
                  <img src={src} alt="" />
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => removeImage(i)}
                    aria-label="Удалить изображение"
                  >
                    ×
                  </button>
                </div>
              ))}
              {images.length < 3 && (
                <label className="dish-form-image-add">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageAdd}
                    style={{ display: 'none' }}
                  />
                  <img src={PLACEHOLDER_IMAGE} alt="" />
                  <span>Добавить</span>
                </label>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="dish-description">Описание</label>
            <textarea
              id="dish-description"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Описание блюда"
            />
          </div>

          <div className="form-group">
            <label htmlFor="dish-composition">Состав (каждый ингредиент с новой строки)</label>
            <textarea
              id="dish-composition"
              value={compositionText}
              onChange={(e) => setCompositionText(e.target.value)}
              rows={4}
              placeholder="Ингредиент 1&#10;Ингредиент 2"
            />
          </div>

          <div className="form-group">
            <label>Порции и цены</label>
            {portions.map((p, i) => (
              <div key={i} className="portion-row">
                <input
                  type="text"
                  placeholder="Порция"
                  value={p.name}
                  onChange={(e) => handlePortionChange(i, 'name', e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Цена"
                  value={p.price}
                  onChange={(e) => handlePortionChange(i, 'price', e.target.value)}
                />
                <button
                  type="button"
                  className="remove-portion-btn"
                  onClick={() => removePortion(i)}
                  disabled={portions.length <= 1}
                  aria-label="Удалить порцию"
                >
                  ×
                </button>
              </div>
            ))}
            <button type="button" className="add-portion-btn" onClick={addPortion}>
              + Добавить порцию
            </button>
          </div>

          <div className="form-group">
            <label htmlFor="dish-status">Статус</label>
            <select
              id="dish-status"
              value={form.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <option value={DISH_STATUS.ACTIVE}>Активно</option>
              <option value={DISH_STATUS.INACTIVE}>Неактивно</option>
            </select>
          </div>

          <div className="dish-form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Отмена
            </button>
            <button type="submit" className="btn-primary">
              {isEdit ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
