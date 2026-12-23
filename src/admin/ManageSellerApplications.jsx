import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getSellerApplicationsApi, reviewSellerApplicationApi } from "../services/api";
import { assetUrl } from "../utils/assetUrl";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";
import ReviewApplicationModal from "./ReviewApplicationModal";

const tabs = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["", "All"]];
const badge = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
};

export default function ManageSellerApplications() {
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [pending, setPending] = useState(null); // { application, action }

  const load = () => {
    setItems(null);
    getSellerApplicationsApi({ status })
      .then((r) => setItems(r.data.applications))
      .catch(() => setItems([]));
  };
  useEffect(load, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const review = async (remark) => {
    const { application: a, action: newStatus } = pending;
    setBusyId(a._id);
    try {
      await reviewSellerApplicationApi(a._id, newStatus, remark);
      toast.success(
        newStatus === "approved" ? `${a.storeName} is now a seller store` : `${a.storeName}: application rejected`
      );
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
      load();
    } finally {
      setBusyId(null);
      setPending(null);
    }
  };

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Seller applications</h1>
      <DashboardNav items={adminLinks} />

      <div className="mb-4 flex gap-2 overflow-x-auto">
        {tabs.map(([value, label]) => (
          <button
            key={label}
            onClick={() => setStatus(value)}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
              status === value ? "border-primary bg-primary text-white" : "border-sky-200 text-gray-600 hover:bg-primary-soft"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {!items ? (
        <Loader />
      ) : !items.length ? (
        <p className="py-8 text-center text-gray-500">No applications here.</p>
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <div key={a._id} className="card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-800">{a.storeName}</p>
                  <p className="text-xs text-gray-400">{new Date(a.createdAt).toLocaleString()}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badge[a.status]}`}>{a.status}</span>
              </div>

              <div className="mt-3 grid gap-3 text-sm text-gray-600 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Applicant</p>
                  <p>{a.user?.name || "Deleted user"}</p>
                  <p className="break-all text-gray-500">{a.user?.email}</p>
                  {a.user && a.user.role !== "buyer" && <p className="text-xs text-amber-600">Already a {a.user.role}</p>}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Store</p>
                  <p>{a.phone}</p>
                  <p className="break-words text-gray-500">{a.address}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Drug licence</p>
                  <p className="break-all">{a.drugLicenseNo}</p>
                  {a.gstNo && <p className="text-gray-500">GST: {a.gstNo}</p>}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-400">Licence file</p>
                  <a href={assetUrl(a.document)} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    Open document
                  </a>
                </div>
              </div>

              {a.description && <p className="mt-3 text-sm text-gray-600">“{a.description}”</p>}
              {a.adminRemark && <p className="mt-2 text-sm text-red-600">Reason: {a.adminRemark}</p>}

              {a.status === "pending" && (
                <div className="mt-4 flex gap-2">
                  <Button variant="success" disabled={busyId === a._id} onClick={() => setPending({ application: a, action: "approved" })}>
                    Approve
                  </Button>
                  <Button variant="danger" disabled={busyId === a._id} onClick={() => setPending({ application: a, action: "rejected" })}>
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pending && (
        <ReviewApplicationModal
          application={pending.application}
          action={pending.action}
          busy={busyId === pending.application._id}
          onClose={() => setPending(null)}
          onConfirm={review}
        />
      )}
    </div>
  );
}