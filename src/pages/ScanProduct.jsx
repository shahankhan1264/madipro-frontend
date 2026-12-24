import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { scanProductApi } from "../services/api";
import { addToCart } from "../redux/slices/cartSlice";
import { assetUrl, formatPrice } from "../utils/assetUrl";
import Button from "../components/common/Button";

const MAX_MB = 5;
const MAX_SIDE = 1600; // photos are shrunk before upload: faster and cheaper

const confColor = { high: "text-emerald-600", medium: "text-amber-600", low: "text-red-600" };

// Shrinks big phone photos to a JPEG under the size limit. Falls back to the original file.
const shrink = (file) =>
  new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
      if (scale === 1 && file.size <= MAX_MB * 1024 * 1024) return resolve(file);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => resolve(blob ? new File([blob], "scan.jpg", { type: "image/jpeg" }) : file),
        "image/jpeg",
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });

function Section({ title, children }) {
  if (!children) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{title}</p>
      <p className="mt-0.5 text-sm text-gray-700">{children}</p>
    </div>
  );
}

export default function ScanProduct() {
  const dispatch = useDispatch();
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null); // { scan, products }

  // Computer webcam. On phones the <input capture> opens the camera app, but on a computer browsers
  // ignore "capture" and show a file picker, so there we open the webcam ourselves.
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [camOpen, setCamOpen] = useState(false);

  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamOpen(false);
  };
  useEffect(() => stopCam, []);

  const takePhoto = async () => {
    const isPhone = window.matchMedia("(pointer: coarse)").matches;
    if (isPhone || !navigator.mediaDevices?.getUserMedia) return cameraRef.current?.click();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setCamOpen(true);
    } catch {
      toast.error("Camera is blocked or not found. Allow camera access, or use Upload image.");
    }
  };

  // attach the stream once the <video> exists
  useEffect(() => {
    if (camOpen && videoRef.current && streamRef.current) videoRef.current.srcObject = streamRef.current;
  }, [camOpen]);

  const snap = () => {
    const v = videoRef.current;
    if (!v?.videoWidth) return toast.error("Camera is not ready yet");
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d").drawImage(v, 0, 0);
    canvas.toBlob((blob) => {
      stopCam();
      if (blob) handleFile(new File([blob], "camera.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.9);
  };

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const onPick = (e) => {
    const raw = e.target.files[0];
    e.target.value = ""; // lets the same photo be picked again
    handleFile(raw);
  };

  const handleFile = async (raw) => {
    if (!raw) return;
    if (!raw.type.startsWith("image/")) return toast.error("Please choose an image");

    setResult(null);
    setPreview(URL.createObjectURL(raw));
    setScanning(true);
    try {
      const file = await shrink(raw);
      if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Image is too large (max ${MAX_MB} MB)`);
      const fd = new FormData();
      fd.append("image", file);
      const res = await scanProductApi(fd);
      setResult({ scan: res.data.scan, products: res.data.products || [] });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Scan failed");
    } finally {
      setScanning(false);
    }
  };

  const add = (product) => {
    dispatch(addToCart({ product, qty: 1 }));
    toast.success(`${product.name} added to cart`);
  };

  const scan = result?.scan;
  const products = result?.products || [];

  return (
    <div className="page">
      <h1 className="mb-1 text-2xl font-bold text-gray-800">Scan a Product</h1>
      <p className="mb-6 text-sm text-gray-500">
        Take a photo or upload one. Our AI tells you what the product is and why it is used, and shows it if we sell it.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card h-fit space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap gap-3">
            <Button type="button" disabled={scanning || camOpen} onClick={takePhoto}>
              📷 Take photo
            </Button>
            <Button type="button" variant="outline" disabled={scanning || camOpen} onClick={() => galleryRef.current?.click()}>
              🖼️ Upload image
            </Button>
          </div>
          {/* capture="environment" opens the rear camera on phones; on a computer it opens the file picker */}
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onPick} />
          <input ref={galleryRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onPick} />

          {camOpen && (
            <div className="space-y-3">
              <video ref={videoRef} autoPlay playsInline muted className="w-full rounded-lg border border-sky-100 bg-black" />
              <div className="flex gap-3">
                <Button type="button" onClick={snap}>📸 Capture</Button>
                <Button type="button" variant="outline" onClick={stopCam}>Cancel</Button>
              </div>
            </div>
          )}

          {!camOpen && (preview ? (
            <img src={preview} alt="Selected product" className="max-h-80 w-full rounded-lg border border-sky-100 object-contain" />
          ) : (
            <p className="rounded-lg border border-dashed border-sky-200 p-8 text-center text-sm text-gray-400">
              Your photo will appear here. Keep the product name on the pack clearly visible.
            </p>
          ))}
          {scanning && <p className="text-sm text-primary">🤖 Scanning your image...</p>}
        </div>

        <div className="space-y-4">
          {scan?.isMedicine === false && (
            <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 font-semibold text-amber-800">
              ⚠️ This is not a medicine
            </div>
          )}

          {scan && !scan.found && (
            <div className="card p-5 text-sm text-gray-700">
              <p className="font-semibold text-gray-800">We could not recognise a product in this photo.</p>
              <p className="mt-1">{scan.notes || "Try a clearer, well-lit photo with the product name facing the camera."}</p>
            </div>
          )}

          {scan?.found && (
            <div className="card space-y-3 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-800">
                  {scan.name}
                  {scan.strength ? ` ${scan.strength}` : ""}
                </h2>
                <p className="text-sm text-gray-500">
                  {[scan.brand, scan.form, scan.category].filter(Boolean).join(" · ")}
                  <span className={`ml-2 text-xs ${confColor[scan.confidence] || ""}`}>{scan.confidence} confidence</span>
                </p>
                {scan.genericName && <p className="text-xs text-gray-500">Contains / generic: {scan.genericName}</p>}
              </div>
              <Section title="What it is">{scan.description}</Section>
              <Section title="Why it is used">{scan.uses}</Section>
              <Section title="How it is generally used">{scan.howToUse}</Section>
              <Section title="Precautions">{scan.precautions}</Section>
              {scan.requiresPrescription && (
                <p className="text-xs text-amber-600">Rx · This is normally sold on a doctor's prescription.</p>
              )}
              <p className="text-xs text-gray-400">
                AI-generated general information, please check the name on the pack. It is not medical advice, so ask your
                doctor or pharmacist before use.
              </p>
            </div>
          )}

          {scan?.found && (
            <div className="card p-5">
              <h3 className="mb-3 font-semibold text-gray-800">Available in our store</h3>
              {!products.length ? (
                <p className="text-sm text-gray-500">
                  This product is not in our store right now.{" "}
                  <Link to={`/products?search=${encodeURIComponent(scan.name)}`} className="text-primary hover:underline">
                    Search similar products
                  </Link>
                </p>
              ) : (
                <div className="space-y-2">
                  {products.map((p) => (
                    <div key={p._id} className="flex items-center gap-3 rounded-md border border-sky-100 p-2">
                      <img src={assetUrl(p.image)} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />
                      <div className="min-w-0 flex-1">
                        <Link to={`/products/${p._id}`} className="block truncate font-medium text-primary hover:underline">
                          {p.name}
                        </Link>
                        <p className="text-xs text-gray-500">
                          {formatPrice(p.price)}
                          {p.unit ? ` · ${p.unit}` : ""}
                          {p.stock <= 0 && <span className="ml-1 text-red-600">· Out of stock</span>}
                        </p>
                      </div>
                      <Button variant="outline" className="shrink-0 !px-2.5 !py-1 text-xs" disabled={p.stock <= 0} onClick={() => add(p)}>
                        Add to cart
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}