import React, { useEffect, useState } from "react";
import api from "./baseUrl";
import { FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import { Pagination, Table, Button } from "antd";

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-700 hover:text-gray-900"
        >
          <FaTimes />
        </button>
        <h2 className="text-2xl font-semibold mb-4">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function OpenOffers() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    pdfTitle: "",
    pdfFile: null,
    pdfUrl: "",
    pdfName: "",
  });
  const [createSaving, setCreateSaving] = useState(false);
  const [createError, setCreateError] = useState("");

  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    id: "",
    pdfTitle: "",
    pdfFile: null,
    existingUrl: "",
    pdfName: "",
  });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const [showDelete, setShowDelete] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  const fetchOpenOffers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/getAllOpenOffers");
      setData(res.data.data || []);
      setErrorMessage("");
    } catch {
      setErrorMessage("Could not load open offers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpenOffers();
  }, []);

  const uploadPdf = async (file) => {
    const fd = new FormData();
    fd.append("pdf", file);
    const res = await api.post("/upload-pdf", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.fileUrl;
  };

  // Prepare paginated data slice
  const paginatedData = data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Define columns for antd Table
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
            {firstPdf.pdfName}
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
          <Button
            type="link"
            onClick={() => openEditModal(record)}
            icon={<FaEdit />}
          />
          <Button
            type="link"
            danger
            onClick={() => openDeleteModal(record)}
            icon={<FaTrash />}
          />
        </div>
      ),
    },
  ];

  const handleCreateChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === "pdfFile" && files?.[0]) {
      setCreateError("");
      setCreateSaving(true);
      try {
        const url = await uploadPdf(files[0]);
        setCreateForm({
          ...createForm,
          pdfFile: files[0],
          pdfUrl: url,
          pdfName: files[0].name,
        });
      } catch {
        setCreateError("Upload failed.");
      } finally {
        setCreateSaving(false);
      }
    } else {
      setCreateForm({ ...createForm, [name]: value });
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const { pdfTitle, pdfUrl, pdfName } = createForm;
    if (!(pdfTitle && pdfUrl && pdfName)) {
      setCreateError("Please fill all fields.");
      return;
    }
    setCreateSaving(true);
    try {
      await api.post("/createOpenOffer", {
        pdfTitle,
        pdf: [{ pdfName, pdf: pdfUrl }],
      });
      fetchOpenOffers();
      setShowCreate(false);
      setCreateForm({ pdfTitle: "", pdfFile: null, pdfUrl: "", pdfName: "" });
    } catch {
      setCreateError("Creation failed.");
    } finally {
      setCreateSaving(false);
    }
  };

  const openEditModal = (offer) => {
    const firstPdf = offer.pdf?.[0] || {};
    setEditForm({
      id: offer._id,
      pdfTitle: offer.pdfTitle,
      pdfFile: null,
      existingUrl: firstPdf.pdf,
      pdfName: firstPdf.pdfName,
    });
    setEditError("");
    setShowEdit(true);
  };

  const handleEditChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === "pdfFile" && files?.[0]) {
      setEditError("");
      setEditSaving(true);
      try {
        const url = await uploadPdf(files[0]);
        setEditForm({
          ...editForm,
          pdfFile: files[0],
          existingUrl: url,
          pdfName: files[0].name,
        });
      } catch {
        setEditError("Upload failed.");
      } finally {
        setEditSaving(false);
      }
    } else {
      setEditForm({ ...editForm, [name]: value });
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const { id, pdfTitle, existingUrl, pdfName } = editForm;
    if (!(id && pdfTitle && existingUrl && pdfName)) {
      setEditError("Please complete all fields.");
      return;
    }
    setEditSaving(true);
    try {
      await api.put("/updateOpenOffer", {
        id,
        pdfTitle,
        pdf: [{ pdfName, pdf: existingUrl }],
      });
      fetchOpenOffers();
      setShowEdit(false);
    } catch {
      setEditError("Update failed.");
    } finally {
      setEditSaving(false);
    }
  };

  const openDeleteModal = (offer) => {
    setSelectedOffer(offer);
    setShowDelete(true);
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await api.delete("/deleteOpenOffer", { data: { id: selectedOffer._id } });
      fetchOpenOffers();
      setShowDelete(false);
    } catch {
      alert("Delete failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-semibold">Open Offers</h1>
        <button
          className="text-white px-4 py-2 rounded hover:bg-green-700"
          onClick={() => {
            setCreateForm({
              pdfTitle: "",
              pdfFile: null,
              pdfUrl: "",
              pdfName: "",
            });
            setCreateError("");
            setShowCreate(true);
          }}
          style={{ backgroundColor: "#223972" }}
        >
          Add Offer
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {errorMessage && <p className="text-red-600">{errorMessage}</p>}

      {/* Ant Design Table */}
      <Table
        dataSource={paginatedData}
        columns={columns}
        rowKey={(record) => record._id}
        pagination={false}
        loading={loading}
        scroll={{ y: 400 }}
        locale={{ emptyText: "No offers found." }}
      />

      {/* Pagination */}
      <div className="flex justify-end mt-6">
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          onChange={(page) => setCurrentPage(page)}
          total={data.length}
          showSizeChanger={false}
        />
      </div>

      {/* Create Modal */}
      {showCreate && (
        <Modal title="Add Open Offer" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
            <input
              name="pdfTitle"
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
            {createError && <p className="text-red-600">{createError}</p>}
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
      {showEdit && (
        <Modal title="Edit Open Offer" onClose={() => setShowEdit(false)}>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <input
              name="pdfTitle"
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
              {editForm.existingUrl ? (
                <a
                  href={editForm.existingUrl}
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
            {editError && <p className="text-red-600">{editError}</p>}
            <button
              type="submit"
              disabled={editSaving}
              className="bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
            >
              {editSaving ? "Updating..." : "Update"}
            </button>
          </form>
        </Modal>
      )}

      {/* Delete Modal */}
      {showDelete && (
        <Modal title="Delete Open Offer" onClose={() => setShowDelete(false)}>
          <p className="mb-4">
            Are you sure you want to delete{" "}
            <strong>{selectedOffer?.pdfTitle}</strong>?
          </p>
          <div className="flex justify-end gap-4">
            <button
              onClick={() => setShowDelete(false)}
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

export default OpenOffers;
