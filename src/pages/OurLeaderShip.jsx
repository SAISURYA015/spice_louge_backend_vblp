import React, { useEffect, useState } from "react";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { Table } from "antd";
import api from "./baseUrl";

function OurLeadership() {
  const [teamLeads, setTeamLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    image: "",
    name: "",
    role: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  const getAllTeamLeads = async () => {
    setLoading(true);
    try {
      const res = await api.get("/teamLeadGetAll");
      setTeamLeads(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (error) {
      console.error("Failed to fetch team leads:", error);
      setTeamLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllTeamLeads();
  }, []);

  const openAddModal = () => {
    setForm({ image: "", name: "", role: "", description: "" });
    setImageFile(null);
    setIsEditMode(false);
    setEditId(null);
    setSuccessMsg("");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openEditModal = (lead) => {
    setForm({
      image: lead.image || "",
      name: lead.name || "",
      role: lead.role || "",
      description: lead.description || "",
    });
    setImageFile(null);
    setIsEditMode(true);
    setEditId(lead._id || lead.id);
    setSuccessMsg("");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openDeleteConfirm = (lead) => {
    setDeleteTarget(lead);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete("/teamLeadDelete", {
        data: { id: deleteTarget._id || deleteTarget.id },
      });
      setSuccessMsg(`Deleted "${deleteTarget.name}" successfully!`);
      getAllTeamLeads();
    } catch (error) {
      setErrorMsg("Failed to delete");
    } finally {
      setDeleteConfirmOpen(false);
      setDeleteTarget(null);
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 3000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.role || !form.description) {
      setErrorMsg("Please fill in all required fields");
      return;
    }

    try {
      setUploading(true);
      let imageUrl = form.image;
      if (imageFile) {
        const formD = new FormData();
        formD.append("image", imageFile);
        const uploadRes = await api.post("/uploadImage", formD, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = { ...form, image: imageUrl };
      if (isEditMode) {
        await api.put("/teamLeadUpdate", { ...payload, id: editId });
        setSuccessMsg("Team lead updated successfully!");
      } else {
        await api.post("/teamLeadCreate", payload);
        setSuccessMsg("Team lead created successfully!");
      }
      setModalOpen(false);
      getAllTeamLeads();
    } catch (error) {
      setErrorMsg("Error submitting data.");
    } finally {
      setUploading(false);
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 3000);
    }
  };

  const handlePageChange = (page) => setCurrentPage(page);

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image, record) =>
        image ? (
          <img
            src={image}
            alt={record.name}
            className="w-14 h-14 rounded-full object-cover"
          />
        ) : (
          <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center text-gray-400">
            N/A
          </div>
        ),
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      responsive: ["md"],
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex justify-end gap-3 text-lg">
          <button
            onClick={() => openEditModal(record)}
            className="text-blue-600 hover:text-blue-800 cursor-pointer"
            title="Edit"
          >
            <EditOutlined />
          </button>
          <button
            onClick={() => openDeleteConfirm(record)}
            className="text-red-600 hover:text-red-800 cursor-pointer"
            title="Delete"
          >
            <DeleteOutlined />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-bold text-cyan-600">
          Our Visionary Leadership
        </h1>
        <button
          onClick={openAddModal}
          style={{ backgroundColor: "#223972" }}
          className="hover:bg-cyan-700 text-white px-4 py-2 cursor-pointer rounded-md"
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

      <Table
        columns={columns}
        dataSource={teamLeads}
        rowKey={(record) => record._id ?? record.id}
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize,
          total: teamLeads.length,
          onChange: handlePageChange,
          showSizeChanger: false,
        }}
        scroll={{ y: 500 }}
      />

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className="bg-white max-w-4xl w-full rounded-lg p-6 overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-bold text-cyan-600 mb-6">
              {isEditMode ? "Edit Team Lead" : "Add Team Lead"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Row 1: Name & Role */}
              <div className="flex flex-col md:flex-row gap-4">
                <input
                  type="text"
                  placeholder="Name"
                  className="flex-1 px-3 py-2 border rounded"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Role"
                  className="flex-1 px-3 py-2 border rounded"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  required
                />
              </div>

              {/* Row 2: Description */}
              <div>
                <textarea
                  rows="3"
                  placeholder="Description"
                  className="w-full px-3 py-2 border rounded"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                />
              </div>

              {/* Row 3: File Upload + Preview */}
              <div className="flex flex-col md:flex-row items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    e.target.files.length > 0 && setImageFile(e.target.files[0])
                  }
                />
                {(form.image || imageFile) && (
                  <img
                    src={
                      imageFile ? URL.createObjectURL(imageFile) : form.image
                    }
                    alt="Preview"
                    className="w-24 h-24 object-cover rounded border"
                  />
                )}
              </div>

              {/* Row 4: Buttons */}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 text-white rounded hover:bg-cyan-700 disabled:opacity-50 cursor-pointer"
                  disabled={uploading}
                >
                  {uploading ? "Uploading..." : isEditMode ? "Update" : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-lg">
            <h3 className="text-xl font-semibold mb-4 text-red-600">
              Confirm Delete
            </h3>
            <p className="mb-6 text-gray-700">
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 border border-gray-300 cursor-pointer rounded hover:bg-gray-100"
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

export default OurLeadership;
