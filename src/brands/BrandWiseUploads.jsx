import React, { useState, useEffect } from "react";
import { Pagination, Table } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "../pages/baseUrl";

const BrandWiseUploads = () => {
  const [brands, setBrands] = useState([]);
  const [banners, setBanners] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  useEffect(() => {
    fetchBrands();
    fetchBanners();
  }, []);

  const fetchBrands = async () => {
    try {
      const res = await api.get("/brandsGetAll");
      setBrands(res.data.data);
    } catch (error) {
      setErrorMsg("Failed to load brands.");
    }
  };

  const fetchBanners = async () => {
    try {
      const res = await api.get("/getAllBrandviseBanners");
      setBanners(res.data.data);
    } catch (error) {
      setErrorMsg("Failed to load banners.");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const resetForm = () => {
    setSelectedBrand("");
    setTitle("");
    setDescription("");
    setImageFile(null);
    setImagePreview(null);
    setEditId(null);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBrand || !title || !description) {
      setErrorMsg("Please fill all required fields.");
      return;
    }

    try {
      setUploading(true);
      setErrorMsg("");
      setSuccessMsg("");

      let imageUrl = imagePreview;
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await api.post("/uploadImage", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const bannerData = {
        id: editId,
        brandId: selectedBrand,
        title,
        description,
        image: imageUrl,
      };

      if (editId) {
        await api.put("/updateBrandViseBanners", bannerData);
        setSuccessMsg("Banner updated successfully!");
      } else {
        await api.post("/createBrandBanners", bannerData);
        setSuccessMsg("Banner uploaded successfully!");
      }

      resetForm();
      setShowModal(false);
      fetchBanners();
    } catch (error) {
      setErrorMsg("Operation failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (item) => {
    setSelectedBrand(item.brandId);
    setTitle(item.title);
    setDescription(item.description);
    setImagePreview(item.image);
    setImageFile(null);
    setEditId(item._id);
    setShowModal(true);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete("/deleteBrandViseBanners", {
        data: { id: deleteId },
      });
      setSuccessMsg("Banner deleted successfully!");
      fetchBanners();
    } catch (error) {
      setErrorMsg("Failed to delete banner.");
    } finally {
      setShowDeleteModal(false);
    }
  };

  // Pagination handlers for AntD Table (pagination is server-side simulated here)
  const paginatedBanners = banners.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Define AntD Table columns
  const columns = [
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
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (url) => (
        <img
          src={url}
          alt="Banner"
          className="h-20 w-32 object-cover rounded"
          style={{ maxWidth: "128px" }}
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex space-x-4">
          <button
            onClick={() => handleEdit(record)}
            className="text-blue-600 hover:underline"
          >
            <EditOutlined className="cursor-pointer" />
          </button>
          <button
            onClick={() => handleDelete(record._id)}
            className="text-red-600 hover:underline"
          >
            <DeleteOutlined className="cursor-pointer" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Brand Wise Uploads</h2>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          style={{ backgroundColor: "#223972" }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer"
        >
          Add Brand Banner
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
        dataSource={paginatedBanners.map((item) => ({
          ...item,
          key: item._id,
        }))}
        pagination={false}
        locale={{ emptyText: "No banners uploaded." }}
        className="shadow-md rounded-lg"
      />

      {/* Pagination */}
      <div className="mt-4 flex justify-center">
        <Pagination
          current={currentPage}
          pageSize={itemsPerPage}
          total={banners.length}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center px-4">
          <div className="bg-white p-6 w-full max-w-4xl rounded shadow-lg relative overflow-auto max-h-[90vh]">
            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-2 right-3 text-gray-400 hover:text-red-500 text-xl"
            >
              &times;
            </button>

            {/* Modal Title */}
            <h3 className="text-2xl font-semibold text-gray-800 mb-6">
              {editId ? "Edit" : "Upload"} Brand Banner
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Row: Brand Select & Title */}
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Select Brand
                  </label>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    required
                  >
                    <option value="">Choose a brand</option>
                    {brands.map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full mt-1 px-3 py-2 border rounded-md"
                    required
                  />
                </div>
              </div>

              {/* Row: Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border rounded-md resize-none h-[100px]"
                  required
                />
              </div>

              {/* Row: Image Upload + Preview */}
              <div className="flex flex-col md:flex-row gap-6 items-center">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Upload Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full mt-1 px-3 py-2 border rounded-md bg-white"
                  />
                </div>

                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-32 w-32 object-cover rounded border mt-2 md:mt-6"
                  />
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition disabled:opacity-50"
              >
                {uploading
                  ? editId
                    ? "Updating..."
                    : "Uploading..."
                  : editId
                  ? "Update"
                  : "Upload"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center px-4">
          <div className="bg-white p-6 w-full max-w-sm rounded shadow-lg relative">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Confirm Deletion
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this brand banner? This action
              cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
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

export default BrandWiseUploads;
