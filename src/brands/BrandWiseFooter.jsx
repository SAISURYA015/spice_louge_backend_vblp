import React, { useEffect, useState } from "react";
import { Table, Modal, Select, message } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "../pages/baseUrl";

const { Option } = Select;

function BrandWiseFooter() {
  const [footers, setFooters] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState({ id: "", brandId: "", image: "" });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFooters();
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const res = await api.get("/brandsGetAll");
      setBrands(res.data.data || []);
    } catch (err) {
      console.error("Error fetching brands:", err);
    }
  };

  const fetchFooters = async () => {
    try {
      const res = await api.get("/getAllBrandsFooterImages");
      setFooters(res.data.data || []);
    } catch (err) {
      console.error("Error fetching footers:", err);
    }
  };

  const openModal = (footer = null) => {
    if (footer) {
      setForm({
        id: footer._id,
        brandId: footer.brandId?._id || "",
        image: footer.image,
      });
      setImagePreview(footer.image);
      setImageFile(null);
    } else {
      setForm({ id: "", brandId: "", image: "" });
      setImagePreview(null);
      setImageFile(null);
    }
    setModalVisible(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!form.brandId || (!imageFile && !form.image)) {
      return message.error("Please select brand and upload an image.");
    }

    setLoading(true);

    try {
      let imageUrl = form.image;

      if (imageFile) {
        const fd = new FormData();
        fd.append("image", imageFile);
        const uploadRes = await api.post("/uploadImage", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = { brandId: form.brandId, image: imageUrl };

      if (form.id) {
        await api.put("/updateBrandsFooterImage", { id: form.id, ...payload });
        message.success("Footer updated successfully");
      } else {
        await api.post("/brand-footer-images", payload);
        message.success("Footer created successfully");
      }

      setModalVisible(false);
      fetchFooters();
    } catch (err) {
      console.error("Submit error:", err);
      message.error("Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete("/deleteBrandsFooterImage", {
        data: { id: deleteId },
      });
      message.success("Footer deleted");
      setDeleteId(null);
      fetchFooters();
    } catch (err) {
      console.error("Delete error:", err);
      message.error("Failed to delete");
    }
  };

  const columns = [
    {
      title: "Brand",
      dataIndex: "brandId",
      key: "brandId",
      render: (brand) => brand?.title || "N/A",
      width: "40%",
      ellipsis: true,
    },
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      width: 120,
      render: (image) => (
        <img
          src={image}
          alt="Footer"
          style={{
            width: "100px",
            height: "60px",
            objectFit: "cover",
            borderRadius: 6,
          }}
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 12,
            fontSize: 18,
          }}
        >
          <button
            onClick={() => openModal(record)}
            style={{
              color: "#1890ff",
              border: "none",
              background: "none",
              cursor: "pointer",
            }}
            aria-label="edit"
          >
            <EditOutlined className="cursor-pointer"/>
          </button>
          <button
            onClick={() => setDeleteId(record._id)}
            style={{
              color: "#ff4d4f",
              border: "none",
              background: "none",
              cursor: "pointer",
            }}
            aria-label="delete"
          >
            <DeleteOutlined className="cursor-pointer" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header with Add Button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Brand Footer Images</h2>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-5 py-2 rounded cursor-pointer hover:bg-blue-700 transition"
        >
          + Add Footer
        </button>
      </div>

      {/* Ant Design Table with fixed layout to avoid horizontal scroll */}
      <Table
        columns={columns}
        dataSource={footers}
        rowKey="_id"
        bordered
        scroll={{ y: 400 }}
        pagination={false}
        style={{ tableLayout: "fixed", width: "100%" }}
      />

      {/* Add/Edit Modal */}
      <Modal
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={handleSubmit}
        title={form.id ? "Edit Footer" : "Add Footer"}
        okText={form.id ? "Update" : "Create"}
        confirmLoading={loading}
        destroyOnClose
      >
        <div className="space-y-4">
          <div>
            <label className="block mb-1">Select Brand</label>
            <Select
              value={form.brandId}
              onChange={(value) => setForm({ ...form, brandId: value })}
              className="w-full"
              placeholder="Select brand"
            >
              {brands.map((b) => (
                <Option key={b._id} value={b._id}>
                  {b.title}
                </Option>
              ))}
            </Select>
          </div>

          <div>
            <label className="block mb-1">Upload Image</label>
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </div>

          {imagePreview && (
            <div>
              <label className="block mb-1">Preview</label>
              <img
                src={imagePreview}
                alt="Preview"
                className="w-48 h-32 object-cover border rounded"
              />
            </div>
          )}
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onOk={confirmDelete}
        okType="danger"
        title="Confirm Delete"
        okText="Delete"
      >
        Are you sure you want to delete this footer image?
      </Modal>
    </div>
  );
}

export default BrandWiseFooter;
