import { useState } from "react";
import { type Category } from "./product";
import styles from "./CategoryFilterModal.module.css";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Chair01Icon,
  DiningTableIcon,
  Sofa01Icon,
  Lamp01Icon,
  BedIcon,
  FlowerPotIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "../../components/Icon";

const categoryIcons: Record<string, IconSvgElement> = {
  Sillas: Chair01Icon,
  Mesas: DiningTableIcon,
  Sofás: Sofa01Icon,
  Lámparas: Lamp01Icon,
  Dormitorio: BedIcon,
  Decoración: FlowerPotIcon,
};

type CategoryFilterModalProps = {
  categories: Category[];
  selectedIds: string[];
  onApply: (ids: string[]) => void;
  onClose: () => void;
};

export function CategoryFilterModal({
  categories,
  selectedIds,
  onApply,
  onClose,
}: Readonly<CategoryFilterModalProps>) {
  const [checkedIds, setCheckedIds] = useState<string[]>(selectedIds);

  function toggle(id: string) {
    setCheckedIds(
      checkedIds.includes(id)
        ? checkedIds.filter((checkedId) => checkedId !== id)
        : [...checkedIds, id],
    );
  }

  return (
    <div className={styles.backdrop}>
      <div role="dialog" aria-modal="true" aria-labelledby="filter-title" className={styles.modal}>
        <header className={styles.header}>
          <h2 id="filter-title">Filtrar productos</h2>
          <button type="button" className={styles.close} aria-label="Cerrar" onClick={onClose}>
            ×
          </button>
        </header>

        <fieldset className={styles.body}>
          <legend>Categorías</legend>
          <div className={styles.options}>
            {categories.map((category) => (
              <label key={category.id} className={styles.option}>
                <input
                  type="checkbox"
                  className={styles.checkbox}
                  checked={checkedIds.includes(category.id)}
                  onChange={() => toggle(category.id)}
                />
                {categoryIcons[category.name] && (
                  <Icon icon={categoryIcons[category.name]} size={28} strokeWidth={1.25} />
                )}
                <span>{category.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <footer className={styles.footer}>
          <button type="button" className={styles.clear} onClick={() => setCheckedIds([])}>
            Limpiar
          </button>
          <button type="button" className={styles.apply} onClick={() => onApply(checkedIds)}>
            Ver productos
          </button>
        </footer>
      </div>
    </div>
  );
}
