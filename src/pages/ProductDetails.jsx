import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductById, clearSelectedProduct } from "../redux/slices/productSlice";
import ProductDetailsView from "../components/product/ProductDetails";
import Loader from "../components/common/Loader";
import Reviews from "../components/product/Reviews";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedProduct, loading, error } = useSelector((state) => state.product);

  useEffect(() => {
    dispatch(fetchProductById(id));
    return () => dispatch(clearSelectedProduct());
  }, [dispatch, id]);

  if (loading) return <Loader />;
  if (error) return <p className="page text-red-600">{error}</p>;

  return (
    <div className="page">
      <ProductDetailsView product={selectedProduct} />
      {selectedProduct && <Reviews productId={selectedProduct._id} />}
    </div>
  );
}