import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getCategories, createCategoryApi, deleteCategoryApi } from "../services/api";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import ConfirmDialog from "../components/common/ConfirmDialog";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

export default function ManageCategories() {
  const [categories, setCategories] = useState(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () =>
    getCategories()
      .then((r) => setCategories(r.data.categories))
      .catch(() => setCategories([]));

  useEffect(() => {
    load();
  }, []);

  // reload this list and tell the search bar to do the same
  const changed = () => {
    load();
    window.dispatchEvent(new Event("categories:changed"));
  };

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await createCategoryApi({ name: name.trim() });
      toast.success("Category added");
      setName("");
      changed();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteCategoryApi(toDelete._id);
      toast.success("Category deleted");
      changed();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Categories</h1>
      <DashboardNav items={adminLinks} />

      <form onSubmit={add} className="card mb-4 flex flex-col gap-2 p-3 sm:flex-row sm:p-4">
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          aria-label="New category name"
          maxLength={50}
        />
        <Button type="submit" disabled={saving || !name.trim()} className="shrink-0">
          {saving ? "Adding..." : "+ Add category"}
        </Button>
      </form>

      {!categories ? (
        <Loader />
      ) : !categories.length ? (
        <p className="py-8 text-center text-gray-500">No categories yet.</p>
      ) : (
        <div className="space-y-3">
          {categories.map((c) => (
            <div key={c._id} className="card flex items-center justify-between gap-3 p-3 sm:p-4">
              <p className="min-w-0 truncate font-medium text-gray-800">{c.name}</p>
              <button onClick={() => setToDelete(c)} className="rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100">
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!toDelete}
        title="Delete this category?"
        icon="🗑️"
        tone="danger"
        confirmText="Yes, delete"
        loading={deleting}
        message={`"${toDelete?.name}" will be permanently deleted.`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
