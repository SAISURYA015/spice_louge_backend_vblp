import React, { useEffect, useState } from "react";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { Pagination } from "antd";
import api from "./baseUrl";

function HeadLeader() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "" });
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    fetchLeaders();
  }, [currentPage]);

  const fetchLeaders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/teamLeadHeadingGetAll");
      const allLeaders = Array.isArray(res.data.data) ? res.data.data : [];
      setTotalItems(allLeaders.length);
      const startIndex = (currentPage - 1) * pageSize;
      const paginatedData = allLeaders.slice(startIndex, startIndex + pageSize);
      setLeaders(paginatedData);
    } catch (err) {
      console.error("Fetch error:", err);
      setLeaders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      setErrorMsg("Please fill in all fields");
      return;
    }
    
    try {
      const payload = { ...form };
      if (isEditMode) {
        await api.put("/teamLeadHeadingUpdate", { ...payload, id: editId });
        setSuccessMsg("Leader updated successfully!");
      } else {
        await api.post("/teamLeadHeadingCreate", payload);
        setSuccessMsg("Leader created successfully!");
      }
      setModalOpen(false);
      fetchLeaders();
    } catch (error) {
      setErrorMsg("Submission failed.");
      console.error("Submit error:", error);
    } finally {
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 3000);
    }
  };

  const openAddModal = () => {
    setForm({ title: "", description: "" });
    setIsEditMode(false);
    setEditId(null);
    setSuccessMsg("");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openEditModal = (leader) => {
    setForm({
      title: leader.title || "",
      description: leader.description || "",
    });
    setIsEditMode(true);
    setEditId(leader._id || leader.id);
    setSuccessMsg("");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openDeleteConfirm = (leader) => {
    setDeleteTarget(leader);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete("/teamLeadHeadingDelete", {
        data: { id: deleteTarget._id || deleteTarget.id },
      });
      setSuccessMsg(`Deleted "${deleteTarget.title}" successfully!`);
      fetchLeaders();
    } catch (error) {
      setErrorMsg("Failed to delete.");
      console.error("Delete error:", error);
    } finally {
      setDeleteConfirmOpen(false);
      setDeleteTarget(null);
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 3000);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };
  
  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-cyan-600">Board of Directors</h1>
        <button
          style={{ backgroundColor: '#223972' }}
          onClick={openAddModal}
          className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-md cursor-pointer"
        >
          Add New
        </button>
      </div>

      {successMsg && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : leaders.length === 0 ? (
        <p>No head leaders found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 rounded divide-y divide-gray-200 text-sm">
            <thead className="bg-cyan-100">
              <tr>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaders.map((leader) => (
                <tr key={leader._id || leader.id}>
                  <td className="px-4 py-2 font-bold">{leader.title}</td>
                  <td className="px-4 py-2">{leader.description}</td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-3 text-lg">
                      <button
                        onClick={() => openEditModal(leader)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit"
                      >
                        <EditOutlined className="cursor-pointer" />
                      </button>
                      <button
                        onClick={() => openDeleteConfirm(leader)}
                        className="text-red-600 hover:text-red-800"
                        title="Delete"
                      >
                        <DeleteOutlined className="cursor-pointer"/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="mt-4 flex justify-center justify-items-center">
            <Pagination
              current={currentPage}
              total={totalItems}
              pageSize={pageSize}
              onChange={handlePageChange}
              showSizeChanger={false}
            />
          </div>
        </div>
      )}

      {/* Modal for Add/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white max-w-md w-full rounded-lg p-6 shadow-lg overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-semibold mb-4 text-cyan-600">
              {isEditMode ? "Edit Head Leader" : "Add Head Leader"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold mb-1">Title</label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border cursor-pointer border-gray-300 rounded hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 cursor-pointer bg-cyan-600 text-white rounded hover:bg-cyan-700"
                >
                  {isEditMode ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-red-600">
              Confirm Delete
            </h3>
            <p className="mb-6 text-gray-700">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.title}</strong>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 cursor-pointer border border-gray-300 rounded hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 cursor-pointer text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeadLeader;
