import React, { useEffect, useState } from "react";
import api from "./baseUrl";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { FaTimes } from "react-icons/fa";
import { Table, Pagination } from "antd";

function PolicyManager() {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [createForm, setCreateForm] = useState({
    pdfFile: null,
    pdfUrl: "",
    pdfName: "",
  });
  const [editForm, setEditForm] = useState({
    id: "",
    pdfFile: null,
    pdfName: "",
    existingUrl: "",
  });

  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  // Fetch all policies from API
  const fetchPolicies = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/GetAllPolicies");
      setPolicies(res.data.data || []);
    } catch {
      setError("Error loading policies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  // Upload PDF helper
  const uploadPdf = async (file) => {
    const fd = new FormData();
    fd.append("pdf", file);
    try {
      const resp = await api.post("/upload-pdf", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return resp.data.fileUrl;
    } catch {
      throw new Error("Upload failed");
    }
  };

  // Create form handlers
  const handleCreateChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    try {
      setSaving(true);
      const url = await uploadPdf(file);
      setCreateForm({ pdfFile: file, pdfUrl: url, pdfName: file.name });
    } catch {
      setFormError("PDF upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!createForm.pdfUrl || !createForm.pdfName) {
      setFormError("Please upload a PDF");
      return;
    }

    const payload = {
      pdf: [{ pdfName: createForm.pdfName, pdf: createForm.pdfUrl }],
    };

    try {
      setSaving(true);
      await api.post("/createPolicy", payload);
      setShowCreate(false);
      setCreateForm({ pdfFile: null, pdfUrl: "", pdfName: "" });
      await fetchPolicies();
    } catch {
      setFormError("Create failed");
    } finally {
      setSaving(false);
    }
  };

  // Edit form handlers
  const openEdit = (policy) => {
    const first = policy.pdf?.[0] || {};
    setEditForm({
      id: policy._id,
      pdfFile: null,
      pdfName: first.pdfName || "",
      existingUrl: first.pdf || "",
    });
    setSelectedPolicy(policy);
    setFormError("");
    setShowEdit(true);
  };

  const handleEditChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    try {
      setSaving(true);
      const url = await uploadPdf(file);
      setEditForm((prev) => ({
        ...prev,
        pdfFile: file,
        existingUrl: url,
        pdfName: file.name,
      }));
    } catch {
      setFormError("PDF upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.existingUrl || !editForm.pdfName) {
      setFormError("Please upload a PDF");
      return;
    }

    const payload = {
      id: editForm.id,
      pdf: [{ pdfName: editForm.pdfName, pdf: editForm.existingUrl }],
    };

    try {
      setSaving(true);
      await api.put("/updatePolicy", payload);
      setShowEdit(false);
      await fetchPolicies();
    } catch {
      setFormError("Update failed");
    } finally {
      setSaving(false);
    }
  };

  // Delete handlers
  const openDelete = (policy) => {
    setSelectedPolicy(policy);
    setFormError("");
    setShowDelete(true);
  };

  const handleDelete = async () => {
    if (!selectedPolicy?._id) return;
    try {
      setLoading(true);
      await api.delete("/deletePolicy", { data: { id: selectedPolicy._id } });
      setShowDelete(false);
      await fetchPolicies();
    } catch {
      setFormError("Delete failed");
    } finally {
      setLoading(false);
    }
  };

  // Prepare data for antd Table, add unique 'key' prop
  const dataSource = policies.map((policy) => {
    const first = policy.pdf?.[0] || {};
    return {
      key: policy._id,
      pdfName: first.pdfName,
      pdfUrl: first.pdf,
      createdAt: policy.createdAt,
      policy,
    };
  });

  // Table columns definition
  const columns = [
    {
      title: "PDF Name",
      dataIndex: "pdfName",
      key: "pdfName",
    },
    {
      title: "View PDF",
      dataIndex: "pdfUrl",
      key: "pdfUrl",
      render: (url) =>
        url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 underline"
          >
            View PDF
          </a>
        ) : (
          "No PDF"
        ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex gap-3">
          <button
            onClick={() => openEdit(record.policy)}
            className="text-blue-600 hover:text-blue-800 cursor-pointer"
            aria-label="Edit policy"
          >
            <EditOutlined />
          </button>
          <button
            onClick={() => openDelete(record.policy)}
            className="text-red-600 hover:text-red-800 cursor-pointer"
            aria-label="Delete policy"
          >
            <DeleteOutlined />
          </button>
        </div>
      ),
    },
  ];

  // Pagination slice
  const paginatedData = dataSource.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          {loading ? "Loading..." : "Policies"}
        </h1>
        <button
          onClick={() => {
            setCreateForm({ pdfFile: null, pdfUrl: "", pdfName: "" });
            setFormError("");
            setShowCreate(true);
          }}
          className="bg-green-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-green-700"
        >
          Add Policy
        </button>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <Table
        dataSource={paginatedData}
        columns={columns}
        pagination={false}
        loading={loading}
        locale={{ emptyText: "No policies found." }}
        rowKey="key"
        scroll={{ x: "max-content" }}
      />

      <div className="flex justify-end mt-6">
        <Pagination
          current={currentPage}
          total={policies.length}
          pageSize={pageSize}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>

      {/* Create / Edit Modal */}
      {(showCreate || showEdit) && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full relative shadow-lg">
            <button
              className="absolute top-3 right-3 text-gray-600 hover:text-black cursor-pointer"
              onClick={() =>
                showCreate ? setShowCreate(false) : setShowEdit(false)
              }
            >
              <FaTimes />
            </button>
            <h2 className="text-xl font-bold mb-4">
              {showCreate ? "Add Policy" : "Edit Policy"}
            </h2>
            <form
              onSubmit={showCreate ? handleCreateSubmit : handleEditSubmit}
              className="flex flex-col gap-4"
            >
              <input
                type="file"
                accept="application/pdf"
                onChange={showCreate ? handleCreateChange : handleEditChange}
                className="border px-3 py-2 rounded"
              />
              {(showCreate ? createForm.pdfUrl : editForm.existingUrl) && (
                <p className="text-green-600">
                  Uploaded: {showCreate ? createForm.pdfName : editForm.pdfName}
                </p>
              )}
              {formError && (
                <p className="text-red-600 font-semibold">{formError}</p>
              )}
              <button
                type="submit"
                className={`rounded text-white py-2 ${
                  showCreate
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-blue-600 hover:bg-blue-700"
                } cursor-pointer ${saving ? "opacity-60" : ""}`}
                disabled={saving}
              >
                {saving ? "Saving..." : showCreate ? "Create" : "Update"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-sm w-full relative">
            <button
              className="absolute top-3 right-3 text-gray-600 hover:text-black cursor-pointer"
              onClick={() => setShowDelete(false)}
            >
              <FaTimes />
            </button>
            <h2 className="text-lg font-bold mb-4">Delete Confirmation</h2>
            <p className="mb-4">
              Are you sure you want to delete{" "}
              <strong>
                {selectedPolicy?.pdf?.[0]?.pdfName || "this item"}?
              </strong>
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDelete(false)}
                className="px-4 py-2 border rounded hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
            {formError && (
              <p className="text-red-600 font-semibold mt-2">{formError}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PolicyManager;
