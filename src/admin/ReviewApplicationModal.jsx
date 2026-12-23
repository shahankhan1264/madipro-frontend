import { useState } from "react";
import Modal from "../components/common/Modal";
import Button from "../components/common/Button";

const MAX = 300; // the server keeps only the first 300 characters

const reasons = [
  ["Unclear document", "The drug licence file is blurry or incomplete. Please upload a clear copy of the full document."],
  ["Licence mismatch", "The drug licence number does not match the uploaded document. Please check the number and apply again."],
  ["Licence expired", "The uploaded drug licence has expired. Please upload a valid, renewed licence."],
  ["Incomplete store details", "The store address or contact details are incomplete. Please add the full details and apply again."],
];

export default function ReviewApplicationModal({ application: a, action, busy, onClose, onConfirm }) {
  const [remark, setRemark] = useState("");
  const approving = action === "approved";
  const name = a.user?.name || "this user";
  const close = () => !busy && onClose();

  return (
    <Modal isOpen onClose={close} title={approving ? "Approve seller application" : "Reject seller application"}>
      <p className="text-sm text-gray-600">
        {approving ? (
          <>
            <b className="text-gray-800">{name}</b> will become a seller with the store{" "}
            <b className="text-gray-800">{a.storeName}</b>.
          </>
        ) : (
          <>
            Tell <b className="text-gray-800">{name}</b> why <b className="text-gray-800">{a.storeName}</b> was not
            approved, so they can fix it and apply again.
          </>
        )}
      </p>

      {approving ? (
        <>
          <dl className="mt-4 space-y-2 rounded-lg bg-primary-soft p-3 text-sm">
            {[["Email", a.user?.email], ["Phone", a.phone], ["Drug licence", a.drugLicenseNo]].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-gray-500">{label}</dt>
                <dd className="break-all text-right text-gray-800">{value || "Not given"}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-gray-500">
            They can add products from the seller dashboard after logging in again. Check the licence file before you
            approve.
          </p>
        </>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {reasons.map(([label, text]) => (
              <button
                key={label}
                type="button"
                onClick={() => setRemark(text)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  remark === text ? "border-primary bg-primary text-white" : "border-sky-200 text-gray-600 hover:bg-primary-soft"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <label htmlFor="remark" className="mt-4 block text-sm font-medium text-gray-700">
            Message to the applicant
          </label>
          <textarea
            id="remark"
            rows={4}
            maxLength={MAX}
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Pick a reason above or write your own"
            className="input mt-1"
          />
          <p className="text-right text-xs text-gray-400">
            {remark.length}/{MAX}
          </p>
        </>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={close} disabled={busy}>
          Cancel
        </Button>
        <Button
          variant={approving ? "success" : "danger"}
          disabled={busy || (!approving && !remark.trim())}
          onClick={() => onConfirm(remark.trim())}
        >
          {busy ? "Saving..." : approving ? "Approve seller" : "Reject application"}
        </Button>
      </div>
    </Modal>
  );
}