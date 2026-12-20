import ProductCard from "./ProductCard";

export default function ProductList({ products = [] }) {
  if (!products.length) {
    return <p className="py-8 text-center text-gray-500">No products found.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}
