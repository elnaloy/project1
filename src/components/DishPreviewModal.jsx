import { useEffect } from 'react';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"%3E%3Crect fill="%23e2e8f0" width="200" height="150"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="14"%3ENет фото%3C/text%3E%3C/svg%3E';

export function DishPreviewModal({ dish, onClose }) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  if (!dish) return null;

  const mainImage =
    dish.images?.length > 0 ? dish.images[0] : PLACEHOLDER_IMAGE;
  const composition =
    Array.isArray(dish.composition) && dish.composition.length > 0
      ? dish.composition
      : ['—'];

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="presentation"
      aria-label="Закрыть предпросмотр"
    >
      <div
        className="modal-content dish-preview-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Закрыть"
        >
          ×
        </button>
        <h2 className="dish-preview-title">{dish.name}</h2>
        <div className="dish-preview-image-wrap">
          <img
            src={mainImage}
            alt={dish.name}
            className="dish-preview-image"
          />
        </div>
        {dish.description && (
          <div className="dish-preview-section">
            <h3 className="dish-preview-section-title">Описание</h3>
            <p className="dish-preview-description">{dish.description}</p>
          </div>
        )}
        <div className="dish-preview-section">
          <h3 className="dish-preview-section-title">Состав</h3>
          <ul className="dish-preview-composition">
            {composition.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
