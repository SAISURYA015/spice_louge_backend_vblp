import React, { useEffect, useState } from "react";
import api from "./baseUrl";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { FaTimes } from "react-icons/fa";
import { Table, Pagination } from "antd";

function Disclosure() {
  const [disclosures, setDisclosures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [createForm, setCreateForm] = useState({
    pdfName: "",
    pdfFile: null,
    pdfUrl: "",
  });
  const [editForm, setEditForm] = useState({
    id: "",
    pdfName: "",
    pdfFile: null,
    pdfUrl: "",
  });

  const [selectedDisclosure, setSelectedDisclosure] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Fetch all disclosures
  const fetchDisclosures = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/GetAllDisclosures");
      setDisclosures(res.data.data || []);
    } catch {
      setError("Error loading disclosures");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisclosures();
  }, []);

  // Upload PDF and return URL
  const uploadPdfFile = async (file) => {
    const fd = new FormData();
    fd.append("pdf", file);
    const resp = await api.post("/upload-pdf", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return resp.data.fileUrl;
  };

  // Handlers for creating a disclosure
  const handleCreateChange = (e) =>
    setCreateForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleCreateFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    try {
      setSaving(true);
      const url = await uploadPdfFile(file);
      setCreateForm((prev) => ({ ...prev, pdfFile: file, pdfUrl: url }));
    } catch {
      setFormError("PDF upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.pdfName.trim() || !createForm.pdfUrl) {
      setFormError("Please enter PDF Name and upload a PDF file");
      return;
    }
    const payload = {
      pdf: [{ pdfName: createForm.pdfName.trim(), pdf: createForm.pdfUrl }],
    };
    try {
      setSaving(true);
      await api.post("/createDisclosures", payload);
      setShowCreate(false);
      setCreateForm({ pdfName: "", pdfFile: null, pdfUrl: "" });
      await fetchDisclosures();
    } catch {
      setFormError("Create failed");
    } finally {
      setSaving(false);
    }
  };

  // Handlers for editing a disclosure
  const openEditModal = (item) => {
    const first = item.pdf?.[0] || {};
    setEditForm({
      id: item._id,
      pdfName: first.pdfName || "",
      pdfFile: null,
      pdfUrl: first.pdf || "",
    });
    setSelectedDisclosure(item);
    setFormError("");
    setShowEdit(true);
  };

  const handleEditChange = (e) =>
    setEditForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleEditFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    try {
      setSaving(true);
      const url = await uploadPdfFile(file);
      setEditForm((prev) => ({ ...prev, pdfFile: file, pdfUrl: url }));
    } catch {
      setFormError("PDF upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.pdfName.trim() || !editForm.pdfUrl) {
      setFormError("Please enter PDF Name and upload a PDF file");
      return;
    }
    const payload = {
      id: editForm.id,
      pdf: [{ pdfName: editForm.pdfName.trim(), pdf: editForm.pdfUrl }],
    };
    try {
      setSaving(true);
      await api.put("/updatePDisclosures", payload);
      setShowEdit(false);
      await fetchDisclosures();
    } catch {
      setFormError("Update failed");
    } finally {
      setSaving(false);
    }
  };

  // Delete handler
  const openDeleteModal = (item) => {
    setSelectedDisclosure(item);
    setFormError("");
    setShowDelete(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedDisclosure?._id) return;
    try {
      setLoading(true);
      await api.delete("/deleteDisclosures", {
        data: { id: selectedDisclosure._id },
      });
      setShowDelete(false);
      await fetchDisclosures();
    } catch {
      setFormError("Delete failed");
    } finally {
      setLoading(false);
    }
  };

  // Table data and columns
  const dataSource = disclosures.map((item) => {
    const first = item.pdf?.[0] || {};
    return {
      key: item._id,
      name: first.pdfName,
      url: first.pdf,
      created: item.createdAt,
      item,
    };
  });

  const columns = [
    { title: "PDF Name", dataIndex: "name", key: "name" },
    {
      title: "View PDF",
      dataIndex: "url",
      key: "url",
      render: (url) =>
        url ? (
          <a href={url} target="_blank" rel="noopener noreferrer">
            View PDF
          </a>
        ) : (
          "No PDF"
        ),
    },
    {
      title: "Created At",
      dataIndex: "created",
      key: "created",
      render: (d) => new Date(d).toLocaleDateString(),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex gap-2">
          <button onClick={() => openEditModal(record.item)}>
            <EditOutlined />
          </button>
          <button
            onClick={() => openDeleteModal(record.item)}
            className="text-red-600"
          >
            <DeleteOutlined />
          </button>
        </div>
      ),
    },
  ];

  const paginatedData = dataSource.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="p-6 mx-auto max-w-4xl">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-semibold">Disclosures</h1>
        <button
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          onClick={() => {
            setCreateForm({ pdfName: "", pdfFile: null, pdfUrl: "" });
            setFormError("");
            setShowCreate(true);
          }}
        >
          + Add Disclosure
        </button>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <Table
        dataSource={paginatedData}
        columns={columns}
        loading={loading}
        pagination={false}
        rowKey="key"
        className="shadow-md rounded"
      />

      <div className="flex justify-end mt-4">
        <Pagination
          current={currentPage}
          total={disclosures.length}
          pageSize={pageSize}
          onChange={setCurrentPage}
          showSizeChanger={false}
        />
      </div>

      {/* Create / Edit Modal */}
      {(showCreate || showEdit) && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md relative">
            <button
              onClick={() =>
                showCreate ? setShowCreate(false) : setShowEdit(false)
              }
              className="absolute top-4 right-4 text-gray-600 hover:text-black"
            >
              <FaTimes size={18} />
            </button>
            <h2 className="text-2xl font-bold mb-4">
              {showCreate ? "Add Disclosure" : "Edit Disclosure"}
            </h2>
            <form
              onSubmit={showCreate ? handleCreateSubmit : handleEditSubmit}
              className="flex flex-col gap-4"
            >
              <label className="font-medium">PDF Name:</label>
              <input
                type="text"
                name="pdfName"
                value={showCreate ? createForm.pdfName : editForm.pdfName}
                onChange={showCreate ? handleCreateChange : handleEditChange}
                className="border px-3 py-2 rounded"
                placeholder="Enter PDF Name"
              />

              <label className="font-medium mt-2">Upload PDF File:</label>
              <input
                type="file"
                accept=".pdf"
                name="pdfFile"
                onChange={showCreate ? handleCreateFile : handleEditFile}
                className="border px-3 py-2 rounded"
              />
              <div className="text-green-600">
                {showCreate
                  ? createForm.pdfFile?.name
                  : editForm.pdfFile?.name ||
                    (editForm.pdfUrl && "File retained from before")}
              </div>

              {formError && <p className="text-red-600">{formError}</p>}

              <button
                type="submit"
                disabled={saving}
                className={`mt-4 py-2 px-4 rounded text-white ${
                  showCreate
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-yellow-600 hover:bg-yellow-700"
                } ${saving ? "opacity-70 cursor-not-allowed" : ""}`}
              >
                {saving ? "Saving…" : showCreate ? "Create" : "Update"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-sm relative">
            <button
              onClick={() => setShowDelete(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-black"
            >
              <FaTimes size={18} />
            </button>
            <h2 className="text-xl font-bold mb-3">Delete Confirmation</h2>
            <p>
              Are you sure you want to delete{" "}
              <strong>
                {selectedDisclosure?.pdf?.[0]?.pdfName || "this item"}?
              </strong>
            </p>
            {formError && <p className="text-red-600 mt-2">{formError}</p>}
            <div className="mt-4 flex gap-3 justify-end">
              <button
                onClick={() => setShowDelete(false)}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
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

export default Disclosure;
