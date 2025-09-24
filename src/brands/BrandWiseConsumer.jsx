import React, { useEffect, useState } from "react";
import api from "../pages/baseUrl";
import { Table, Pagination } from "antd";
import "antd/dist/reset.css";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

function BrandWiseConsumer() {
  const [brands, setBrands] = useState([]);
  const [consumers, setConsumers] = useState([]);
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const [form, setForm] = useState({
    id: "",
    brandId: "",
    title: "",
    image: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    getAllAvailableBrands();
    getConsumersByBrand();
  }, []);

  const getAllAvailableBrands = async () => {
    try {
      const res = await api.get("/brandsGetAll");
      setBrands(res.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const getConsumersByBrand = async () => {
    try {
      setLoading(true);
      const res = await api.get("/getAllConsumersEveryDay");
      const allConsumers = res.data.data || [];
      setConsumers(allConsumers);
      setCurrentPage(1);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!form.brandId || !form.title) {
      setErrorMsg("All fields are required.");
      return;
    }

    try {
      let imageUrl = form.image;
      if (imageFile) {
        const imageForm = new FormData();
        imageForm.append("image", imageFile);
        const uploadRes = await api.post("/uploadImage", imageForm, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        id: form.id,
        brandId: form.brandId,
        title: form.title,
        image: imageUrl,
      };

      if (form.id) {
        await api.put("/updateConsumersEveryDay", payload);
        setSuccessMsg("Consumer updated successfully.");
      } else {
        await api.post("/createConsumersEveryDay", payload);
        setSuccessMsg("Consumer created successfully.");
      }

      setShowModal(false);
      setForm({ id: "", brandId: "", title: "", image: "" });
      setImageFile(null);
      setImagePreview(null);
      getConsumersByBrand();
    } catch (error) {
      setErrorMsg("Failed to submit consumer.");
      console.error(error);
    }
  };

  const openDeleteModal = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete("/deleteConsumersEveryDay", {
        data: { id: deleteId },
      });
      setConsumers(consumers.filter((item) => item._id !== deleteId));
      setShowDeleteModal(false);
      setDeleteId(null);
    } catch (error) {
      console.error(error);
      setShowDeleteModal(false);
      setDeleteId(null);
    }
  };

  const handleEdit = (consumer) => {
    setForm({
      id: consumer._id,
      brandId: consumer.brandId?._id || consumer.brandId,
      title: consumer.title,
      image: consumer.image,
    });
    setImagePreview(consumer.image);
    setImageFile(null);
    setShowModal(true);
  };

  // ANT DESIGN TABLE COLUMNS
  const columns = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (text) => <span className="font-semibold">{text}</span>,
    },
    {
      title: "Brand",
      dataIndex: "brandId",
      key: "brandId",
      render: (brand) => brand?.title || "N/A",
    },
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image, record) => (
        <img
          src={image}
          alt={record.title}
          className="w-24 h-16 object-cover rounded"
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (text, record) => (
        <div className="flex space-x-3">
          <button
            onClick={() => handleEdit(record)}
            className="text-blue-600 hover:underline"
          >
            <EditOutlined className="cursor-pointer"/>
          </button>
          <button
            onClick={() => openDeleteModal(record._id)}
            className="text-red-600 hover:underline"
          >
            <DeleteOutlined className="cursor-pointer" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-bold text-cyan-700">
          Brand-wise Consumers
        </h1>
        <button
          onClick={() => {
            setForm({
              id: "",
              brandId: selectedBrandId || "",
              title: "",
              image: "",
            });
            setImageFile(null);
            setImagePreview(null);
            setErrorMsg("");
            setSuccessMsg("");
            setShowModal(true);
          }}
          className="bg-cyan-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-cyan-700"
        >
          Add Consumer
        </button>
      </div>

      <Table
        columns={columns}
        dataSource={consumers}
        loading={loading}
        rowKey="_id"
        pagination={{
          current: currentPage,
          pageSize,
          total: consumers.length,
          onChange: (page) => setCurrentPage(page),
        }}
        bordered
      />

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white w-full max-w-4xl p-6 rounded shadow-lg relative max-h-[90vh] overflow-auto">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-4 text-gray-500 hover:text-red-600 text-xl cursor-pointer"
            >
              &times;
            </button>
            <h2 className="text-xl font-semibold text-cyan-700 mb-6">
              {form.id ? "Edit Consumer" : "Add New Consumer"}
            </h2>

            {errorMsg && (
              <div className="bg-red-100 text-red-700 p-2 mb-3 rounded">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="bg-green-100 text-green-700 p-2 mb-3 rounded">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col md:flex-row md:space-x-6 gap-3">
                <select
                  name="brandId"
                  value={form.brandId}
                  onChange={handleFormChange}
                  required
                  className="flex-1 p-3 border rounded"
                >
                  <option value="">-- Select Brand --</option>
                  {brands.map((brand) => (
                    <option key={brand._id} value={brand._id}>
                      {brand.title}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  name="title"
                  placeholder="Consumer Title"
                  value={form.title}
                  onChange={handleFormChange}
                  required
                  className="flex-1 p-3 border rounded"
                />
              </div>

              <div className="flex flex-col md:flex-row md:items-center md:space-x-6 gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="flex-1 p-3 border rounded bg-white cursor-pointer"
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="mt-4 md:mt-0 md:w-40 md:h-32 object-cover rounded border"
                  />
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-cyan-600 text-white py-3 rounded hover:bg-cyan-700"
              >
                {form.id ? "Update" : "Create"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white w-full max-w-sm p-6 rounded shadow-lg text-center">
            <h2 className="text-xl font-semibold text-red-600 mb-4">
              Confirm Delete
            </h2>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete this consumer?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={confirmDelete}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BrandWiseConsumer;
