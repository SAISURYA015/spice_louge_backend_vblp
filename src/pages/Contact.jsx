import React, { useState, useEffect } from "react";
import { Table, message } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "../pages/baseUrl";

function Contact() {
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
  const [statusDropdownId, setStatusDropdownId] = useState(null);

  // Fetch all contact banners
  const fetchBanners = async () => {
    try {
      const res = await api.get("/getAllContactBanner");
      setData(res.data.data || []);
    } catch (err) {
      console.error("Fetch Error:", err);
      message.error("Failed to load contact banners");
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // Handle input changes including file uploads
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

  // Open modal for create or edit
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

  // Submit create or update
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = form.imagePreview;

      if (form.imageFile) {
        const fd = new FormData();
        fd.append("image", form.imageFile);
        const uploadRes = await api.post("/uploadImage", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        id: form.id,
        title: form.title,
        description: form.description,
        image: imageUrl,
      };

      if (mode === "create") {
        await api.post("/createContactBanner", payload);
        message.success("Contact banner created");
      } else {
        await api.put("/updateContactBanner", payload);
        message.success("Contact banner updated");
      }

      setIsModalOpen(false);
      fetchBanners();
    } catch (err) {
      console.error("Submit Error:", err);
      message.error("Failed to upload contact banner");
    } finally {
      setSaving(false);
    }
  };

  // Delete contact banner
  const handleDelete = async () => {
    try {
      await api.delete("/deleteContactBanner", { data: { id: deleteId } });
      message.success("Contact banner deleted");
      fetchBanners();
    } catch (err) {
      console.error("Delete Error:", err);
      message.error("Delete failed");
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  // Toggle status active/inactive (optional, depends if your backend supports this)
  const toggleStatus = async (id, newStatus) => {
    try {
      await api.put("/update-status", { id, isActive: newStatus });
      message.success(`Status updated to ${newStatus ? "Active" : "Inactive"}`);
      setStatusDropdownId(null);
      fetchBanners();
    } catch (err) {
      console.error("Status Error:", err);
      message.error("Failed to update status");
    }
  };

  // Table columns
  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (img) => (
        <img
          src={img}
          alt="Contact Banner"
          className="w-16 h-16 object-cover rounded"
        />
      ),
    },
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "Description", dataIndex: "description", key: "description" },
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
      render: (_, rec) => (
        <div className="space-x-3">
          <EditOutlined
            onClick={() => openModal(rec)}
            className="text-blue-600 cursor-pointer"
          />
          <DeleteOutlined
            onClick={() => {
              setDeleteId(rec._id);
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
        <h1 className="text-3xl font-bold">Contact Banners</h1>
        <button
          onClick={() => openModal()}
          className="px-4 py-2 bg-blue-700 text-white rounded"
        >
          Add Contact Banner
        </button>
      </div>

      <Table
        columns={columns}
        dataSource={data.map((i) => ({ ...i, key: i._id }))}
        pagination={{ pageSize: 5 }}
        className="bg-white rounded shadow"
      />

      {/* Modal for Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full p-6 overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-semibold mb-4">
              {mode === "create" ? "Add Contact Banner" : "Edit Contact Banner"}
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
                  name="description"
                  required
                  value={form.description}
                  onChange={handleChange}
                  className="w-full rounded px-3 py-2 border"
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
                  className="px-4 py-2 rounded border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-green-600 text-white rounded"
                >
                  {saving ? "Uploading..." : "Uplaod"}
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
            <p>Are you sure you want to delete this contact banner?</p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 rounded border"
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

export default Contact;
