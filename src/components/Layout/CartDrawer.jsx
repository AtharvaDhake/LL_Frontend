import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { LuTrash2, LuArrowRight, LuShoppingBag } from "react-icons/lu";
import { useShop, money } from "../../catalog";
import { Modal, Stepper, Photo } from "../UI";
import { cartRequest } from "../../redux/slice/cartSlice";
export function Items({ items, editable = false }) {
  const { kits } = useShop();
  const dispatch = useDispatch();
  const { loading } = useSelector((s) => s.cart);
  return items.map((item) => {
    const kit = kits.find((k) => k._id === item.productId);
    const update = (quantity) =>
      dispatch(
        cartRequest({ method: quantity ? "PUT" : "DELETE", productId: item.productId, quantity }),
      );
    return (
      <div className="cart-line" key={item.productId}>
        <Photo src={kit?.photos[0] || item.image} alt="" />
        <div>
          <Link to={"/product/" + item.productId}>{kit?.title || item.name}</Link>
          {editable ? (
            <Stepper
              disabled={loading}
              value={item.quantity}
              max={kit?.countInStock}
              onChange={update}
            />
          ) : (
            <p>Qty {item.quantity}</p>
          )}
        </div>
        <div>
          <b>{money(item.quantity * item.price)}</b>
          {editable && (
            <button
              className="icon"
              aria-label={"Remove " + item.name}
              onClick={() => update(0)}
              disabled={loading}
            >
              <LuTrash2 />
            </button>
          )}
        </div>
      </div>
    );
  });
}
export default function CartDrawer() {
  const { setPanel } = useShop();
  const { products, loading, totalPrice, error } = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  return (
    <Modal title="Your cart" side close={() => setPanel("")}>
      {error && (
        <p className="error" role="alert">
          {error} <button onClick={() => dispatch(cartRequest())}>Retry</button>
        </p>
      )}
      {!products.length ? (
        <div className="empty centered">
          <LuShoppingBag />
          <h3>{loading ? "Loading cart…" : error ? "Cart unavailable" : "Your cart is empty"}</h3>
          <Link className="btn" to="/collections/all">
            Browse kits
          </Link>
        </div>
      ) : (
        <>
          <Items items={products} editable />
          <h3 className="spread">
            Subtotal <span>{money(totalPrice)}</span>
          </h3>
          <Link
            className="btn wide"
            to="/checkout"
            onClick={(e) => {
              if (loading) e.preventDefault();
            }}
          >
            Checkout <LuArrowRight />
          </Link>
          <button className="text-link" onClick={() => setPanel("")}>
            Continue shopping
          </button>
        </>
      )}
    </Modal>
  );
}
