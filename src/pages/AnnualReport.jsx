import React, { useEffect, useState } from "react";
import { Pagination } from "antd";
import api from "./baseUrl";
import { FaEdit, FaTrash, FaTimes } from "react-icons/fa";

function AnnualReport() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [createForm, setCreateForm] = useState({
    buttonTitle: "",
    pdfFile: null,
    pdfUrl: "",
  });
  const [createFormError, setCreateFormError] = useState("");
  const [createSaving, setCreateSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    id: "",
    buttonTitle: "",
    pdfFile: null,
    pdfUrl: "",
  });
  const [editFormError, setEditFormError] = useState("");
  const [editSaving, setEditSaving] = useState(false);

  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    getAnnualReport();
  }, []);

  const getAnnualReport = async () => {
    try {
      setLoading(true);
      const res = await api.get("/getAllAnnualReports");
      setData(res.data.data || []);
    } catch {
      setErrorMessage("Failed to load annual reports.");
    } finally {
      setLoading(false);
    }
  };

  const uploadPdfFile = async (file) => {
    const formData = new FormData();
    formData.append("pdf", file);
    try {
      const res = await api.post("/upload-pdf", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res?.data?.fileUrl || "";
    } catch {
      return "";
    }
  };

  const handleCreateChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === "pdfFile" && files?.[0]) {
      setCreateFormError("");
      setCreateSaving(true);
      const url = await uploadPdfFile(files[0]);
      setCreateSaving(false);
      if (!url) {
        setCreateFormError("Failed to upload PDF file.");
        return;
      }
      setCreateForm((prev) => ({
        ...prev,
        pdfFile: files[0],
        pdfUrl: url,
      }));
    } else {
      setCreateForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateFormError("");
    if (!createForm.buttonTitle || !createForm.pdfUrl) {
      setCreateFormError("Please enter title and upload a PDF.");
      return;
    }
    setCreateSaving(true);
    try {
      await api.post("/createAnnualReport", {
        buttonTitle: createForm.buttonTitle,
        pdf: createForm.pdfUrl,
      });
      await getAnnualReport();
      setShowCreateModal(false);
      setCreateForm({ buttonTitle: "", pdfFile: null, pdfUrl: "" });
    } catch {
      setCreateFormError("Failed to create report.");
    } finally {
      setCreateSaving(false);
    }
  };

  const openEditModal = (report) => {
    setEditForm({
      id: report._id,
      buttonTitle: report.buttonTitle,
      pdfFile: null,
      pdfUrl: report.pdf,
    });
    setEditFormError("");
    setShowEditModal(true);
  };

  const handleEditChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === "pdfFile" && files?.[0]) {
      setEditFormError("");
      setEditSaving(true);
      const url = await uploadPdfFile(files[0]);
      setEditSaving(false);
      if (!url) {
        setEditFormError("Failed to upload PDF file.");
        return;
      }
      setEditForm((prev) => ({
        ...prev,
        pdfFile: files[0],
        pdfUrl: url,
      }));
    } else {
      setEditForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.buttonTitle) {
      setEditFormError("Title is required.");
      return;
    }
    setEditSaving(true);
    try {
      await api.put("/updateAnnualReport", {
        id: editForm.id,
        buttonTitle: editForm.buttonTitle,
        pdf: editForm.pdfUrl,
      });
      await getAnnualReport();
      setShowEditModal(false);
      setEditForm({ id: "", buttonTitle: "", pdfFile: null, pdfUrl: "" });
    } catch {
      setEditFormError("Failed to update report.");
    } finally {
      setEditSaving(false);
    }
  };

  const openDeleteModal = (report) => {
    setSelectedReport(report);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedReport?._id) return;
    setLoading(true);
    try {
      await api.delete("/deleteAnnualReport", {
        data: { id: selectedReport._id },
      });
      await getAnnualReport();
      setShowDeleteModal(false);
      setSelectedReport(null);
    } catch {
      alert("Failed to delete annual report.");
    } finally {
      setLoading(false);
    }
  };

  const pagedData = data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const totalPages = Math.ceil(data.length / pageSize);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Annual Report</h1>
        <button
          onClick={() => {
            setCreateForm({ buttonTitle: "", pdfFile: null, pdfUrl: "" });
            setCreateFormError("");
            setShowCreateModal(true);
          }}
          className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition cursor-pointer"
        >
          Add Annual Data
        </button>
      </div>

      {errorMessage && <p className="text-red-600 mb-4">{errorMessage}</p>}
      {loading && <p>Loading...</p>}

      <div className="overflow-x-auto border rounded shadow">
        <table className="min-w-full table-auto border-collapse">
          <thead className="bg-gray-100 sticky top-0">
            <tr>
              <th className="border px-4 py-2 text-left">Title</th>
              <th className="border px-4 py-2 text-left">PDF</th>
              <th className="border px-4 py-2 text-left">Created At</th>
              <th className="border px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pagedData.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-4">
                  No data found.
                </td>
              </tr>
            ) : (
              pagedData.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">{item.buttonTitle}</td>
                  <td className="border px-4 py-2">
                    <a
                      href={item.pdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline cursor-pointer"
                    >
                      View PDF
                    </a>
                  </td>
                  <td className="border px-4 py-2">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </td>
                  <td className="border px-4 py-2 flex gap-3">
                    <button
                      onClick={() => openEditModal(item)}
                      className="text-blue-600 hover:text-blue-900 cursor-pointer"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => openDeleteModal(item)}
                      className="text-red-600 hover:text-red-900 cursor-pointer"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Ant Design Pagination */}
      <div className="flex justify-end mt-4">
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={data.length}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>

      {/* Modals */}
      {showCreateModal && (
        <Modal
          title="Add Annual Report"
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateSubmit}
          form={createForm}
          onChange={handleCreateChange}
          saving={createSaving}
          error={createFormError}
          isEdit={false}
        />
      )}

      {showEditModal && (
        <Modal
          title="Edit Annual Report"
          onClose={() => setShowEditModal(false)}
          onSubmit={handleEditSubmit}
          form={editForm}
          onChange={handleEditChange}
          saving={editSaving}
          error={editFormError}
          isEdit={true}
        />
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 shadow-lg relative">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 cursor-pointer"
            >
              <FaTimes />
            </button>
            <h3 className="text-lg font-semibold mb-4">Delete Annual Report</h3>
            <p className="mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold">
                {selectedReport?.buttonTitle}
              </span>
              ?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded border border-gray-400 hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 cursor-pointer"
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

function Modal({
  title,
  onClose,
  onSubmit,
  form,
  onChange,
  saving,
  error,
  isEdit,
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 relative shadow-lg">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-600 hover:text-gray-900 cursor-pointer"
        >
          <FaTimes />
        </button>
        <h2 className="text-xl font-semibold mb-4">{title}</h2>
        {error && <p className="text-red-600 mb-2">{error}</p>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Title</label>
            <input
              type="text"
              name="buttonTitle"
              value={form.buttonTitle}
              onChange={onChange}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block font-medium mb-1">
              {isEdit ? "Upload PDF (optional)" : "Upload PDF"}
            </label>
            <input
              type="file"
              name="pdfFile"
              accept="application/pdf"
              onChange={onChange}
              className="w-full cursor-pointer"
              required={!isEdit}
            />
            {form.pdfUrl && (
              <p className="mt-1 text-sm">
                Current PDF:{" "}
                <a
                  href={form.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline cursor-pointer"
                >
                  View PDF
                </a>
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className={`w-full py-2 rounded text-white ${
              saving
                ? "bg-blue-300 cursor-not-allowed"
                : "bg-blue-700 hover:bg-blue-800"
            }`}
          >
            {saving ? "Uploading..." : isEdit ? "Update" : "Upload"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AnnualReport;
