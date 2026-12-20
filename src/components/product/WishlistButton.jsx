import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { addToWishlist, removeFromWishlist } from "../../redux/slices/wishlistSlice";

export default function WishlistButton({ productId, className = "" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const saved = useSelector((s) => s.wishlist.items.some((p) => p._id === productId));

  // sellers and admins don't have a wishlist
  if (isAuthenticated && user?.role !== "buyer") return null;

  const toggle = async (e) => {
    e.preventDefault(); // product card is a link, don't open it
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info("Please login to save products");
      return navigate("/login", { state: { from: "/wishlist" } });
    }
    const result = await dispatch(saved ? removeFromWishlist(productId) : addToWishlist(productId));
    if (result.error) toast.error(result.payload);
    else toast.success(saved ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow hover:scale-110 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-5 w-5 ${saved ? "fill-red-500 stroke-red-500" : "fill-none stroke-gray-500"}`}
        strokeWidth="2"
      >
        <path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3 5 6.5 5c2 0 3.5 1.1 5.5 3.2C14 6.1 15.5 5 17.5 5 21 5 22.8 8.6 21.5 11.8 19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
}