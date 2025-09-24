import React, { useState, useEffect } from "react";
import api from "./baseUrl";
import { Table, message } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

function FranchiseBanner() {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [statusDropdownId, setStatusDropdownId] = useState(null);
  const [mode, setMode] = useState("create");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: "",
    title: "",
    content: "",
    imageFile: null,
    imagePreview: "",
  });
  

  // Fetch all banners
  const getAllFranchise = async () => {
    try {
      const res = await api.get("/getAllFranchiseBanner");
      setData(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch franchise banners", err);
      message.error("Failed to load franchise banners");
    }
  };

  useEffect(() => {
    getAllFranchise();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imageFile") {
      const file = files[0];
      setForm((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: URL.createObjectURL(file),
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const openModal = (item = null) => {
    if (item) {
      setMode("edit");
      setForm({
        id: item._id,
        title: item.title,
        content: item.description,
        imageFile: null,
        imagePreview: item.image,
      });
    } else {
      setMode("create");
      setForm({
        id: "",
        title: "",
        content: "",
        imageFile: null,
        imagePreview: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = form.imagePreview;

      if (form.imageFile) {
        const uploadData = new FormData();
        uploadData.append("image", form.imageFile);
        const uploadRes = await api.post("/uploadImage", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        title: form.title,
        description: form.content,
        image: imageUrl,
      };

      if (mode === "create") {
        await api.post("/createFranchiseBanner", payload);
        message.success("Franchise banner created");
      } else {
        payload.id = form.id;
        await api.put("/updateFranchiseBanner", payload);
        message.success("Franchise banner updated");
      }

      await getAllFranchise();
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error saving banner:", err);
      message.error("Failed to upload banner");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete("/deleteFranchiseBanner", {
        data: { id: deleteId },
      });
      message.success("Franchise banner deleted");
      await getAllFranchise();
    } catch (err) {
      console.error("Error deleting banner:", err);
      message.error("Failed to delete banner");
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  const toggleStatus = async (id, newStatus) => {
    try {
      await api.put("/update-status", { id, isActive: newStatus });
      message.success(`Status updated to ${newStatus ? "Active" : "Inactive"}`);
      setStatusDropdownId(null);
      await getAllFranchise();
    } catch (err) {
      console.error("Status update error", err);
      message.error("Failed to update status");
    }
  };

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (src) => (
        <img
          src={src}
          alt="Franchise Banner"
          className="w-16 h-16 object-cover rounded"
        />
      ),
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (text) => <span className="font-bold">{text}</span>,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Status",
      key: "status",
      render: (_, rec) => (
        <div className="relative inline-block text-left">
          <button
            onClick={() =>
              setStatusDropdownId(statusDropdownId === rec._id ? null : rec._id)
            }
            className={`px-3 py-1 rounded text-white ${
              rec.isActive ? "bg-green-600" : "bg-gray-500"
            }`}
          >
            {rec.isActive ? "Active" : "Inactive"}
          </button>
          {statusDropdownId === rec._id && (
            <div className="absolute mt-1 w-28 bg-white border rounded shadow z-50">
              <button
                onClick={() => toggleStatus(rec._id, true)}
                className="w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Active
              </button>
              <button
                onClick={() => toggleStatus(rec._id, false)}
                className="w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Inactive
              </button>
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "right",
      render: (_, record) => (
        <div className="space-x-3">
          <EditOutlined
            onClick={() => openModal(record)}
            className="text-blue-600 cursor-pointer"
          />
          <DeleteOutlined
            onClick={() => {
              setDeleteId(record._id);
              setIsDeleteModalOpen(true);
            }}
            className="text-red-600 cursor-pointer"
          />
        </div>
      ),
    },
  ];

  const tableData = data.map((item) => ({ ...item, key: item._id }));

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Franchise Banners</h1>
        <button
          onClick={() => openModal()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Add Franchise Banner
        </button>
      </div>

      <div className="bg-white rounded shadow">
        <Table
          columns={columns}
          dataSource={tableData}
          pagination={{ pageSize: 5 }}
        />
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full p-6 overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-semibold mb-4">
              {mode === "create"
                ? "Add Franchise Banner"
                : "Edit Franchise Banner"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1">Title</label>
                <input
                  name="title"
                  required
                  value={form.title}
                  onChange={handleChange}
                  className="w-full rounded px-3 py-2 border"
                />
              </div>
              <div>
                <label className="block mb-1">Description</label>
                <textarea
                  name="content"
                  required
                  value={form.content}
                  onChange={handleChange}
                  className="w-full rounded px-3 py-2 border resize-none"
                  rows={4}
                />
              </div>
              <div>
                <label className="block mb-1">Image</label>
                <input type="file" name="imageFile" onChange={handleChange} />
              </div>
              {form.imagePreview && (
                <img
                  src={form.imagePreview}
                  alt="Preview"
                  className="w-32 h-32 object-cover border rounded mt-2"
                />
              )}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  {saving ? "Uploading..." : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-semibold mb-4">Confirm Deletion</h2>
            <p className="mb-6">Are you sure you want to delete this banner?</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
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

export default FranchiseBanner;
