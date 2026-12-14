import { useState } from "react";
import { useParams } from "react-router";
import { Pagination } from "@ecommerce-shop/ui";
import { ProductCard } from "./ProductCard";
import styles from "./ProductCard.module.css";
import pageStyles from "./CatalogPage.module.css";
import { useGetCategoriesQuery, useGetProductsQuery } from "./catalogApi";
import { formatEuro, priceWithTax } from "../../lib/money";

const PAGE_SIZE = 16;

export function CategoryPage() {
  const { categoryId = "" } = useParams();
  const [page, setPage] = useState(1);
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data, isLoading, error } = useGetProductsQuery({ page, categoryIds: [categoryId] });

  const category = categories.find((c) => c.id === categoryId);
  const total = data?.total ?? 0;

  if (isLoading) return <p>Cargando productos...</p>;
  if (error) return <p>No se han podido cargar los productos.</p>;

  return (
    <>
      <h1>{category?.name ?? "Categoría"}</h1>
      {total === 0 ? (
        <p>No hay productos en esta categoría</p>
      ) : (
        <>
          <section className={styles.cardContainer}>
            {data?.products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                imgURL={product.imgURL}
                title={product.title}
                description={product.description}
                price={formatEuro(priceWithTax(Number(product.basePrice), Number(product.taxRate)))}
                isSoldOut={product.stock === 0}
              />
            ))}
          </section>
          <Pagination
            currentPage={page}
            totalPages={Math.ceil(total / PAGE_SIZE)}
            onPageChange={setPage}
            previousLabel="Anterior"
            nextLabel="Siguiente"
            className={pageStyles.pagination}
          />
        </>
      )}
    </>
  );
}
