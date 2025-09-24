import React, { useState, useEffect } from "react";
import api from "../pages/baseUrl";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { Table, Modal, Button, message } from "antd";

const initialForm = {
  _id: null,
  brand: "",
  title: "",
  description: "",
  image: "",
};

function BrandAbout() {
  const [brands, setBrands] = useState([]);
  const [brandAbouts, setBrandAbouts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  useEffect(() => {
    fetchBrands();
    fetchBrandAbouts();
  }, [isEditMode]);

  const fetchBrands = async () => {
    try {
      const res = await api.get("/brandsGetAll");
      setBrands(res.data.data);
    } catch (err) {
      console.error("Error fetching brands:", err);
      setErrorMsg("Failed to fetch brands.");
    }
  };

  const fetchBrandAbouts = async () => {
    try {
      const res = await api.get("/getAllBrandAbouts");
      setBrandAbouts(res.data.data);
    } catch (err) {
      console.error("Error fetching Brand Abouts:", err);
      setErrorMsg("Failed to fetch Brand Abouts.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const openModal = (edit = false, item = initialForm) => {
    setForm({
      _id: item._id || null,
      brand: typeof item.brand === "string" ? item.brand : item.brand?._id || "",
      title: item.title || "",
      description: item.description || "",
      image: item.image || "",
    });
    setImagePreview(item.image || null);
    setImageFile(null);
    setIsEditMode(edit);
    setShowModal(true);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const closeModal = () => {
    setForm(initialForm);
    setImageFile(null);
    setImagePreview(null);
    setShowModal(false);
    setIsEditMode(false);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.brand || !form.title.trim() || !form.description.trim()) {
      setErrorMsg("Please fill all required fields.");
      return;
    }

    try {
      setUploading(true);
      let imageUrl = form.image;

      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);

        const uploadRes = await api.post("/uploadImage", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        brandId: form.brand,
        title: form.title.trim(),
        description: form.description.trim(),
        image: imageUrl,
      };

      if (isEditMode) {
        await api.put("/updateBrandAbout", { id: form._id, ...payload });
        setSuccessMsg("Brand About updated successfully!");
      } else {
        await api.post("/createBrandAbout", payload);
        setSuccessMsg("Brand About created successfully!");
      }

      closeModal();
      fetchBrandAbouts();
    } catch (error) {
      console.error("Error submitting Brand About:", error.response || error);
      const message =
        error.response?.data?.message || "Failed to submit Brand About.";
      setErrorMsg(message);
    } finally {
      setUploading(false);
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 4000);
    }
  };

  const confirmDelete = (item) => {
    setItemToDelete(item);
  };

  const cancelDelete = () => {
    setItemToDelete(null);
  };

  const handleDelete = async () => {
    if (!itemToDelete?._id) return;

    try {
      await api.delete("/deleteBrandAbout", { data: { id: itemToDelete._id } });
      setSuccessMsg("Brand About deleted successfully.");
      fetchBrandAbouts();
    } catch (err) {
      console.error("Failed to delete Brand About:", err);
      setErrorMsg("Failed to delete Brand About.");
    } finally {
      setItemToDelete(null);
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 4000);
    }
  };

  // Ant Design Table columns
  const columns = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (text) => <span className="font-bold">{text}</span>,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
    },
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      width: 120,
      render: (image, record) =>
        image ? (
          <img
            src={image}
            alt={record.title}
            className="h-16 w-24 object-cover rounded"
          />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      align: "right",
      render: (_, record) => (
        <div className="flex justify-end space-x-2">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openModal(true, record)}
            aria-label="Edit"
            title="Edit"
          />
          <Button
            type="text"
            icon={<DeleteOutlined />}
            onClick={() => confirmDelete(record)}
            danger
            aria-label="Delete"
            title="Delete"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-3xl font-bold text-cyan-600">Brand About Manager</h1>
        <button
          onClick={() => openModal(false)}
          style={{ backgroundColor: "#223972" }}
          className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700 cursor-pointer"
        >
          Add Brand About
        </button>
      </div>

      {successMsg && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded">
          {errorMsg}
        </div>
      )}

      <Table
        columns={columns}
        dataSource={brandAbouts}
        rowKey={(record) => record._id}
        pagination={{ pageSize: 3 }}
        bordered
        scroll={{ x: 700 }}
      />

      {/* Modal for Add/Edit Brand About */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white w-full max-w-4xl p-6 rounded-lg shadow-lg relative overflow-auto max-h-[90vh]">
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-3 right-4 text-gray-500 hover:text-red-600 text-xl"
              aria-label="Close"
            >
              &times;
            </button>

            {/* Title */}
            <h2 className="text-xl font-semibold text-cyan-700 mb-6">
              {isEditMode ? "Edit Brand About" : "Add New Brand About"}
            </h2>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Row 1: Brand Select, Title */}
              <div className="flex flex-col md:flex-row gap-6">
                <select
                  name="brand"
                  value={form.brand}
                  onChange={handleInputChange}
                  required
                  className="flex-1 p-3 border rounded bg-white"
                >
                  <option value="">Select Brand</option>
                  {brands.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name || b.title || "Unnamed Brand"}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  name="title"
                  placeholder="Title"
                  value={form.title}
                  onChange={handleInputChange}
                  required
                  className="flex-1 p-3 border rounded"
                />
              </div>

              {/* Row 2: Description */}
              <textarea
                name="description"
                placeholder="Description"
                value={form.description}
                onChange={handleInputChange}
                required
                rows={3}
                className="w-full p-3 border rounded resize-none"
              />

              {/* Row 3: File Upload and Image Preview */}
              <div className="flex flex-col md:flex-row items-center gap-6">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="flex-1 p-3 border rounded bg-white"
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-32 w-32 object-cover rounded border"
                  />
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={uploading}
                className="w-full cursor-pointer bg-cyan-600 text-white py-3 rounded hover:bg-cyan-700 transition disabled:opacity-50"
              >
                {uploading
                  ? "Uploading..."
                  : isEditMode
                  ? "Update Brand About"
                  : "Create Brand About"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
            <h2 className="text-lg font-bold text-red-600 mb-4">
              Delete Confirmation
            </h2>
            <p className="mb-4">
              Are you sure you want to delete Brand About{" "}
              <strong>{itemToDelete.title}</strong>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={cancelDelete}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BrandAbout;
