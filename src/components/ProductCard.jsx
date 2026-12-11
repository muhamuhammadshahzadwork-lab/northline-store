
import { Plus, Check } from "lucide-react";
import { useState } from "react";

export default function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product);
    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  return (
    <article className="product-card">
      <div className="product-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
        />

        <button
          className="quick-add"
          type="button"
          onClick={handleAdd}
          aria-label={`Add ${product.name} to bag`}
        >
          {added ? <Check size={19} /> : <Plus size={19} />}
        </button>
      </div>

      <p className="eyebrow">{product.category}</p>

      <h3>{product.name}</h3>

      <p className="product-color">{product.color}</p>

      <p className="product-price">
        ${Number(product.price).toFixed(2)} USD
      </p>
    </article>
  );
}

