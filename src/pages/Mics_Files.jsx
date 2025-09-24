import React, { useEffect, useState } from "react";
import api from "./baseUrl"; // your axios instance or similar
import { FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import { Table, Pagination } from "antd";

export default function Mics_Files() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    pdfTitle: "",
    pdfFile: null,
    pdfUrl: "",
    pdfName: "",
  });
  const [createSaving, setCreateSaving] = useState(false);
  const [createFormError, setCreateFormError] = useState("");

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    id: "",
    pdfTitle: "",
    pdfFile: null,
    existingPdfUrl: "",
    pdfName: "",
  });
  const [editSaving, setEditSaving] = useState(false);
  const [editFormError, setEditFormError] = useState("");

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  // Fetch all files
  const getAllMicsFileData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/getAllMiscFiles");
      setData(res.data.data || []);
      setErrorMessage("");
    } catch {
      setErrorMessage("Failed to load miscellaneous files.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllMicsFileData();
  }, []);

  // Handle create form changes
  const handleCreateChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === "pdfFile" && files?.[0]) {
      const file = files[0];
      const formData = new FormData();
      formData.append("pdf", file);

      try {
        setCreateSaving(true);
        const uploadRes = await api.post("/upload-pdf", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const fileUrl = uploadRes?.data?.fileUrl;
        if (!fileUrl) throw new Error();

        setCreateForm((prev) => ({
          ...prev,
          pdfFile: file,
          pdfUrl: fileUrl,
          pdfName: file.name,
        }));
        setCreateFormError("");
      } catch {
        setCreateFormError("PDF upload failed.");
      } finally {
        setCreateSaving(false);
      }
    } else {
      setCreateForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Submit create
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const { pdfTitle, pdfUrl, pdfName } = createForm;

    if (!pdfTitle || !pdfUrl || !pdfName) {
      setCreateFormError("Please fill all fields.");
      return;
    }

    try {
      setCreateSaving(true);
      const payload = {
        pdfTitle,
        pdf: [{ pdfName, pdf: pdfUrl }],
      };
      await api.post("/createMiscFile", payload);
      await getAllMicsFileData();
      setShowCreateModal(false);
      setCreateForm({ pdfTitle: "", pdfFile: null, pdfUrl: "", pdfName: "" });
    } catch {
      setCreateFormError("Creation failed.");
    } finally {
      setCreateSaving(false);
    }
  };

  // Open edit modal with data
  const openEditModal = (file) => {
    const firstPdf = file.pdf?.[0] || {};
    setEditForm({
      id: file._id,
      pdfTitle: file.pdfTitle,
      pdfFile: null,
      existingPdfUrl: firstPdf.pdf || "",
      pdfName: firstPdf.pdfName || "",
    });
    setEditFormError("");
    setShowEditModal(true);
  };

  // Handle edit form changes
  const handleEditChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === "pdfFile" && files?.[0]) {
      const file = files[0];
      const formData = new FormData();
      formData.append("pdf", file);

      try {
        setEditSaving(true);
        const res = await api.post("/upload-pdf", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const fileUrl = res?.data?.fileUrl;
        if (!fileUrl) throw new Error();

        setEditForm((prev) => ({
          ...prev,
          pdfFile: file,
          existingPdfUrl: fileUrl,
          pdfName: file.name,
        }));
        setEditFormError("");
      } catch {
        setEditFormError("Failed to upload PDF.");
      } finally {
        setEditSaving(false);
      }
    } else {
      setEditForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Submit edit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const { id, pdfTitle, existingPdfUrl, pdfName } = editForm;

    if (!id || !pdfTitle || !existingPdfUrl || !pdfName) {
      setEditFormError("All fields required.");
      return;
    }

    try {
      setEditSaving(true);
      const payload = {
        id,
        pdfTitle,
        pdf: [{ pdfName, pdf: existingPdfUrl }],
      };
      await api.put("/updateMiscFile", payload);
      await getAllMicsFileData();
      setShowEditModal(false);
    } catch {
      setEditFormError("Update failed.");
    } finally {
      setEditSaving(false);
    }
  };

  // Open delete modal
  const openDeleteModal = (file) => {
    setSelectedFile(file);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const handleDelete = async () => {
    if (!selectedFile?._id) return;

    try {
      setLoading(true);
      await api.delete("/deleteMiscFile", { data: { id: selectedFile._id } });
      await getAllMicsFileData();
      setShowDeleteModal(false);
    } catch {
      alert("Delete failed.");
    } finally {
      setLoading(false);
    }
  };

  // Columns for Ant Design Table
  const columns = [
    {
      title: "Title",
      dataIndex: "pdfTitle",
      key: "pdfTitle",
    },
    {
      title: "PDF",
      key: "pdf",
      render: (_, record) => {
        const firstPdf = record.pdf?.[0];
        return firstPdf?.pdf ? (
          <a
            href={firstPdf.pdf}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 underline"
          >
            {firstPdf.pdfName || "View PDF"}
          </a>
        ) : (
          "No PDF"
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex gap-3">
          <button
            onClick={() => openEditModal(record)}
            className="text-blue-600"
            aria-label="Edit"
          >
            <FaEdit className="cursor-pointer" />
          </button>
          <button
            onClick={() => openDeleteModal(record)}
            className="text-red-600"
            aria-label="Delete"
          >
            <FaTrash className="cursor-pointer" />
          </button>
        </div>
      ),
    },
  ];

  // Calculate paginated data slice
  const paginatedData = data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">Miscellaneous Files</h1>
        <button
          onClick={() => {
            setCreateForm({
              pdfTitle: "",
              pdfFile: null,
              pdfUrl: "",
              pdfName: "",
            });
            setCreateFormError("");
            setShowCreateModal(true);
          }}
          style={{ backgroundColor: "#223972" }}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 cursor-pointer"
        >
          Add Data
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {errorMessage && <p className="text-red-600">{errorMessage}</p>}

      <Table
        columns={columns}
        dataSource={paginatedData.map((item) => ({ ...item, key: item._id }))}
        pagination={false}
        loading={loading}
        locale={{ emptyText: "No files found." }}
      />

      <div className="flex justify-end mt-6">
        <Pagination
          current={currentPage}
          total={data.length}
          pageSize={pageSize}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <Modal title="Add Misc File" onClose={() => setShowCreateModal(false)}>
          <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
            <input
              name="pdfTitle"
              type="text"
              placeholder="Title"
              value={createForm.pdfTitle}
              onChange={handleCreateChange}
              className="border px-3 py-2 rounded"
              required
            />
            <input
              type="file"
              name="pdfFile"
              accept="application/pdf"
              onChange={handleCreateChange}
              className="border px-3 py-2 rounded"
              required
            />
            {createForm.pdfUrl && (
              <p className="text-green-600">Uploaded: {createForm.pdfName}</p>
            )}
            {createFormError && (
              <p className="text-red-600">{createFormError}</p>
            )}
            <button
              type="submit"
              disabled={createSaving}
              className="bg-green-600 text-white py-2 rounded hover:bg-green-700"
            >
              {createSaving ? "Saving..." : "Create"}
            </button>
          </form>
        </Modal>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <Modal title="Edit Misc File" onClose={() => setShowEditModal(false)}>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <input
              name="pdfTitle"
              type="text"
              value={editForm.pdfTitle}
              onChange={handleEditChange}
              className="border px-3 py-2 rounded"
              required
            />
            <input
              type="file"
              name="pdfFile"
              accept="application/pdf"
              onChange={handleEditChange}
              className="border px-3 py-2 rounded"
            />
            <p>
              Current PDF:{" "}
              {editForm.existingPdfUrl ? (
                <a
                  href={editForm.existingPdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  {editForm.pdfName}
                </a>
              ) : (
                "No PDF"
              )}
            </p>
            {editFormError && <p className="text-red-600">{editFormError}</p>}
            <button
              type="submit"
              disabled={editSaving}
              className="bg-blue-600 text-white py-2 cursor-pointer rounded hover:bg-blue-700"
            >
              {editSaving ? "Updating..." : "Update"}
            </button>
          </form>
        </Modal>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <Modal
          title="Delete Misc File"
          onClose={() => setShowDeleteModal(false)}
        >
          <p className="mb-4">
            Are you sure you want to delete{" "}
            <strong>{selectedFile?.pdfTitle}</strong>?
          </p>
          <div className="flex justify-end gap-4">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="border px-4 py-2 rounded"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const Modal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 relative">
      <button
        onClick={onClose}
        className="absolute top-3 right-3 text-gray-700 hover:text-gray-900"
        aria-label="Close modal"
      >
        <FaTimes />
      </button>
      <h2 className="text-2xl font-semibold mb-4">{title}</h2>
      {children}
    </div>
  </div>
);
