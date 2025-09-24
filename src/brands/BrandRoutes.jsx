import React, { useState, useEffect } from "react";
import { Table, Pagination } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "../pages/baseUrl";

const BrandRoutes = () => {
  const [data, setData] = useState([]);
  const [brands, setBrands] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [heading, setHeading] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imagePreview, setImagePreview] = useState("");

  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [uploading, setUploading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  useEffect(() => {
    fetchBrands();
    fetchData();
  }, []);

  const fetchBrands = async () => {
    try {
      const res = await api.get("/brandsGetAll");
      setBrands(res.data.data);
    } catch {
      setErrorMsg("Failed to load brands.");
    }
  };

  const fetchData = async () => {
    try {
      const res = await api.get("/getAllWhatIsBrand");
      setData(res.data.data || []);
    } catch {
      setErrorMsg("Failed to load Brand Routes.");
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Image must be 5MB or smaller.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await api.post("/uploadImage", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImagePreview(res.data.imageUrl);
    } catch {
      setErrorMsg("Image upload failed.");
    }
  };

  const resetForm = () => {
    setSelectedBrandId("");
    setHeading("");
    setTitle("");
    setDescription("");
    setImagePreview("");
    setEditId(null);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !selectedBrandId ||
      !heading ||
      !title ||
      !description ||
      !imagePreview
    ) {
      setErrorMsg("All fields are required.");
      return;
    }

    const payload = {
      id: editId,
      brandId: selectedBrandId,
      heading,
      items: [
        {
          title,
          description,
          image: imagePreview,
        },
      ],
    };

    try {
      setUploading(true);
      if (editId) {
        await api.put("/updateWhatIsBrand", payload);
        setSuccessMsg("Brand route updated successfully!");
      } else {
        await api.post("/createWhatIsBrand", payload);
        setSuccessMsg("Brand route created successfully!");
      }

      resetForm();
      setShowModal(false);
      fetchData();
    } catch {
      setErrorMsg("Operation failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (item) => {
    setEditId(item._id);
    setSelectedBrandId(item.brandId?._id || "");
    setHeading(item.heading || "");
    setTitle(item.items[0]?.title || "");
    setDescription(item.items[0]?.description || "");
    setImagePreview(item.items[0]?.image || "");
    setShowModal(true);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete("/deleteWhatIsBrand", { data: { id: deleteId } });
      setSuccessMsg("Deleted successfully!");
      fetchData();
    } catch {
      setErrorMsg("Failed to delete.");
    } finally {
      setShowDeleteModal(false);
    }
  };

  // Prepare columns for Ant Design Table
  const columns = [
    {
      title: "Brand",
      dataIndex: "brandId",
      key: "brandId",
      render: (brand) => brand?.title || "No Brand",
    },
    {
      title: "Heading",
      dataIndex: "heading",
      key: "heading",
    },
    {
      title: "Title",
      dataIndex: "items",
      key: "title",
      render: (items) => items[0]?.title || "",
    },
    {
      title: "Description",
      dataIndex: "items",
      key: "description",
      render: (items) => items[0]?.description || "",
    },
    {
      title: "Image",
      dataIndex: "items",
      key: "image",
      render: (items) =>
        items[0]?.image ? (
          <img
            src={items[0].image}
            alt="brand"
            className="w-24 h-16 object-cover rounded shadow"
          />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex space-x-4 justify-center text-xl">
          <button
            onClick={() => handleEdit(record)}
            className="text-blue-600 hover:text-blue-800"
          >
            <EditOutlined className="cursor-pointer"/>
          </button>
          <button
            onClick={() => handleDelete(record._id)}
            className="text-red-600 hover:text-red-800"
          >
            <DeleteOutlined className="cursor-pointer" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 md:gap-0">
        <h2 className="text-3xl font-bold text-gray-800">Brand Routes</h2>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition cursor-pointer"
        >
          {editId ? "Edit" : "Add"} Brand Route
        </button>
      </div>

      {successMsg && (
        <div className="bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded">
          {errorMsg}
        </div>
      )}

      {/* Ant Design Table */}
      <Table
        columns={columns}
        dataSource={data}
        rowKey="_id"
        pagination={{
          current: currentPage,
          pageSize: itemsPerPage,
          total: data.length,
          onChange: (page) => setCurrentPage(page),
          showSizeChanger: false,
        }}
        bordered
      />

      {/* Modal: Add/Edit */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex justify-center items-center px-4 py-6 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl relative shadow-lg">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-4 text-3xl text-gray-400 hover:text-gray-600 cursor-pointer"
              aria-label="Close"
            >
              &times;
            </button>

            <h3 className="text-2xl font-semibold mb-6 text-gray-800">
              {editId ? "Edit" : "Add"} Brand Route
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Inputs */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Select Brand
                    </label>
                    <select
                      value={selectedBrandId}
                      onChange={(e) => setSelectedBrandId(e.target.value)}
                      className="w-full border px-3 py-2 rounded"
                      required
                    >
                      <option value="">-- Choose Brand --</option>
                      {brands.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Heading
                    </label>
                    <input
                      type="text"
                      value={heading}
                      onChange={(e) => setHeading(e.target.value)}
                      className="w-full border px-3 py-2 rounded"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full border px-3 py-2 rounded"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      className="w-full border px-3 py-2 rounded"
                      required
                    />
                  </div>
                </div>

                {/* Image Section */}
                <div className="flex flex-col items-center justify-center space-y-4">
                  <div className="w-full">
                    <label className="block text-sm font-medium mb-1">
                      Upload Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="cursor-pointer"
                    />
                  </div>

                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full max-w-xs object-contain rounded border"
                    />
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowModal(false);
                  }}
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : editId ? "Update" : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex justify-center items-center px-4 py-6">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Confirm Delete
            </h3>
            <p className="mb-6 text-gray-600">
              Are you sure you want to delete this Brand Route?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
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
};

export default BrandRoutes;
