import React, { useState, useEffect } from "react";
import { Table, message } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "./baseUrl";

function BrandUpload() {
  const [data, setData] = useState([]);
  const [form, setForm] = useState({
    id: "",
    title: "",
    description: "",
    imageFile: null,
    imagePreview: "",
  });
  const [mode, setMode] = useState("create");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusDropdownId, setStatusDropdownId] = useState(null); // 👈 for dropdown toggle

  const fetchBanners = async () => {
    try {
      const res = await api.get("/bannersGetAll");
      setData(res.data.data || []);
    } catch (error) {
      console.error("Error fetching banners:", error);
      message.error("Failed to load banners");
    }
  };

  useEffect(() => {
    fetchBanners();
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
        description: item.description,
        imageFile: null,
        imagePreview: item.image,
      });
    } else {
      setMode("create");
      setForm({
        id: "",
        title: "",
        description: "",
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
        title: form.title || "",
        description: form.description || "",
        image: imageUrl,
      };

      if (mode === "create") {
        await api.post("/createBanner", payload);
        message.success("Banner created");
      } else {
        await api.put("/bannersUpdate", { ...payload, id: form.id });
        message.success("Banner updated");
      }

      await fetchBanners(); // ✅ Make sure fetch completes before closing modal
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      message.error("Failed to upload banner");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete("/bannersDelete", { data: { id: deleteId } });
      message.success("Banner deleted");
      fetchBanners();
    } catch (err) {
      console.error(err);
      message.error("Delete failed");
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  const toggleStatus = async (id, newStatus) => {
    try {
      await api.put("/update-status", { id, isActive: newStatus });
      message.success(`Status updated to ${newStatus ? "Active" : "Inactive"}`);
      setStatusDropdownId(null);
      fetchBanners();
    } catch (err) {
      console.error(err);
      message.error("Failed to update status");
    }
  };

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image) => (
        <img
          src={image}
          alt="banner"
          className="w-16 h-16 object-cover rounded"
        />
      ),
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Status",
      key: "status",
      render: (_, record) => (
        <div className="relative inline-block text-left">
          <button
            onClick={() =>
              setStatusDropdownId(
                statusDropdownId === record._id ? null : record._id
              )
            }
            className={`px-3 py-1 rounded text-white focus:outline-none ${
              record.isActive ? "bg-green-600" : "bg-gray-500"
            }`}
          >
            {record.isActive ? "Active" : "Inactive"}
          </button>

          {statusDropdownId === record._id && (
            <div className="absolute mt-1 w-28 bg-white border rounded shadow-md z-50">
              <button
                onClick={() => toggleStatus(record._id, true)}
                className="w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Active
              </button>
              <button
                onClick={() => toggleStatus(record._id, false)}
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

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Home Banners</h1>
        <button
          onClick={() => openModal()}
          className="px-4 py-2 bg-blue-700 text-white rounded"
        >
          Add Banner
        </button>
      </div>

      <Table
        columns={columns}
        dataSource={data.map((item) => ({ ...item, key: item._id }))}
        pagination={{ pageSize: 5 }}
        className="bg-white rounded shadow"
      />

      {/* Modal for Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl p-6 overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-semibold mb-4">
              {mode === "create" ? "Add Banner" : "Edit Banner"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1">Title</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Enter title (optional)"
                />
              </div>
              <div>
                <label className="block mb-1">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Enter description (optional)"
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
                  className="w-32 h-32 object-cover border rounded"
                />
              )}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded"
                  disabled={saving}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg max-w-sm w-full">
            <h3 className="text-lg font-semibold mb-4">Confirm Deletion</h3>
            <p>Are you sure you want to delete this banner?</p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded"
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

export default BrandUpload;
