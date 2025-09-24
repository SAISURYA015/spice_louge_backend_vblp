import React, { useEffect, useState } from "react";
import { Table, Pagination } from "antd";
import api from "./baseUrl";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

const initialForm = {
  id: null,
  title: "",
  description: "",
  image: "",
};

function Coorporation() {
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  useEffect(() => {
    getAllBrands();
  }, []);

  const getAllBrands = async () => {
    try {
      const response = await api.get("/brandsGetAll");
      setBrands(response.data.data || []);
    } catch (error) {
      console.error("Error fetching brands", error);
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

  const openModal = (isEdit = false, brand = initialForm) => {
    setForm(brand);
    setIsEditMode(isEdit);
    setImagePreview(brand?.image || null);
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
    if (!form.title || !form.description) {
      setErrorMsg("All fields are required.");
      return;
    }

    try {
      setUploading(true);
      let imageUrl = form.image;

      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await api.post("/uploadImage", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        title: form.title,
        description: form.description,
        image: imageUrl,
      };

      if (isEditMode) {
        await api.put("/brandsUpdate", { ...payload, id: form._id });
        setSuccessMsg("Brand updated successfully!");
      } else {
        await api.post("/brandsCreate", payload);
        setSuccessMsg("Brand created successfully!");
      }

      closeModal();
      getAllBrands();
    } catch (error) {
      console.error("Error submitting brand", error);
      setErrorMsg("Failed to submit brand.");
    } finally {
      setUploading(false);
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 1500);
    }
  };

  const confirmDelete = (brand) => {
    setBrandToDelete(brand);
  };

  const cancelDelete = () => {
    setBrandToDelete(null);
  };

  const handleDelete = async () => {
    if (!brandToDelete?._id) return;

    try {
      await api.delete("/brandsDelete", {
        data: { id: brandToDelete._id },
      });
      setSuccessMsg(`Brand "${brandToDelete.title}" deleted successfully.`);
      getAllBrands();
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to delete brand.");
    } finally {
      setBrandToDelete(null);
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 1500);
    }
  };

  // Table Columns for Ant Design Table
  const columns = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (text) => <strong>{text}</strong>,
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
      render: (image, record) => (
        <img
          src={image}
          alt={record.title}
          className="h-16 w-24 object-cover rounded"
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => openModal(true, record)}>
            <EditOutlined className="cursor-pointer text-blue-600 hover:text-blue-800" />
          </button>
          <button onClick={() => confirmDelete(record)}>
            <DeleteOutlined className="cursor-pointer text-red-600 hover:text-red-800" />
          </button>
        </div>
      ),
    },
  ];

  // Pagination change handler for Table
  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-3xl font-bold text-cyan-600">Our Corporation</h1>
        <button
          onClick={() => openModal(false)}
          style={{ backgroundColor: "#223972" }}
          className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700 cursor-pointer"
        >
          Add New Brand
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

      {/* Ant Design Table */}
      <Table
        columns={columns}
        dataSource={brands}
        rowKey={(record) => record._id}
        pagination={{ current: currentPage, pageSize }}
        onChange={handleTableChange}
        scroll={{ y: 400 }}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white w-full max-w-4xl p-6 rounded-lg shadow-lg relative overflow-auto max-h-[90vh]">
            <button
              onClick={closeModal}
              className="absolute top-3 right-4 text-gray-500 hover:text-red-600 text-xl"
            >
              &times;
            </button>

            <h2 className="text-2xl font-semibold text-cyan-700 mb-6">
              {isEditMode ? "Edit Brand" : "Add New Brand"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <label className="block mb-1 font-medium">Title</label>
                  <input
                    type="text"
                    name="title"
                    placeholder="Title"
                    value={form.title}
                    onChange={handleInputChange}
                    required
                    className="w-full p-3 border rounded focus:outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="block mb-1 font-medium">Description</label>
                  <textarea
                    name="description"
                    placeholder="Description"
                    value={form.description}
                    onChange={handleInputChange}
                    required
                    rows={3}
                    className="w-full p-3 border rounded focus:outline-none resize-none h-[100px]"
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-6 items-center">
                <div className="flex-1">
                  <label className="block mb-1 font-medium">Brand Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full p-3 border rounded bg-white"
                  />
                </div>
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-32 w-32 object-cover rounded border"
                  />
                )}
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full bg-cyan-600 text-white py-3 rounded hover:bg-cyan-700 transition disabled:opacity-50"
                >
                  {uploading
                    ? "Uploading..."
                    : isEditMode
                    ? "Update Brand"
                    : "Create Brand"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {brandToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded shadow-lg max-w-sm w-full">
            <h2 className="text-lg font-bold text-red-600 mb-4">
              Delete Confirmation
            </h2>
            <p className="mb-4">
              Are you sure you want to delete brand{" "}
              <strong>{brandToDelete.title}</strong>?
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

export default Coorporation;
