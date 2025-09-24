import React, { useEffect, useState } from "react";
import api from "./baseUrl"; // Your axios instance with baseURL
import { Table, Modal, Button, message, Pagination } from "antd";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

const initialForm = {
  id: null,
  logo: "",
  content: "",
  path: "",
  externalUrl: "",
};

function LogoUpload() {
  const [form, setForm] = useState(initialForm);
  const [logos, setLogos] = useState([]);
  const [companyLogo, setCompanyLogo] = useState(null); // Current active logo
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [logoToDelete, setLogoToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Fetch logos
  useEffect(() => {
    fetchLogos();
  }, []);

  const fetchLogos = async () => {
    setLoading(true);
    try {
      const res = await api.get("/logosGetAll");
      const logosData = res.data?.data || [];
      setLogos(logosData);

      // Find active logo if you have an 'isActive' flag (optional)
      // const activeLogo = logosData.find(logo => logo.isActive);
      // setCompanyLogo(activeLogo?.logo || null);

      // Otherwise just set first logo as active display
      if (logosData.length > 0) {
        setCompanyLogo(logosData[0].logo);
      } else {
        setCompanyLogo(null);
      }
    } catch (error) {
      message.error("Error loading logos.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (edit = false, logo = initialForm) => {
    setForm({
      id: logo._id || null,
      logo: logo.logo || "",
      content: logo.content || "",
      path: logo.path || "",
      externalUrl: logo.externalUrl || "",
    });
    setIsEditMode(edit);
    setImagePreview(logo.logo || null);
    setImageFile(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setForm(initialForm);
    setImagePreview(null);
    setImageFile(null);
    setShowModal(false);
    setIsEditMode(false);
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
    if (!imageFile && !isEditMode) {
      return message.error("Please select a logo image.");
    }
    try {
      setUploading(true);
      let logoUrl = form.logo;

      if (imageFile) {
        const fd = new FormData();
        fd.append("image", imageFile);
        const res = await api.post("/uploadImage", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        logoUrl = res.data.logo || res.data.imageUrl;
      }

      const payload = {
        logo: logoUrl,
        content: form.content,
        path: form.path,
        externalUrl: form.externalUrl,
      };

      if (isEditMode) {
        await api.put("/logosUpdate", { id: form.id, ...payload });
        message.success("Logo updated successfully.");
      } else {
        await api.post("/logosCreate", payload);
        message.success("Logo created successfully.");
      }

      await fetchLogos();
      closeModal();
    } catch (err) {
      console.error(err);
      message.error("Failed to submit logo.");
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = (logo) => {
    setLogoToDelete(logo);
  };

  const handleDelete = async () => {
    if (!logoToDelete?._id) return;
    try {
      await api.delete("/logosDelete", { data: { id: logoToDelete._id } });
      message.success("Logo deleted.");
      await fetchLogos();
    } catch (error) {
      message.error("Failed to delete logo.");
      console.error(error);
    } finally {
      setLogoToDelete(null);
    }
  };

  const columns = [
    {
      title: "Logo",
      dataIndex: "logo",
      key: "logo",
      render: (logo) => (
        <img
          src={logo}
          alt="Logo"
          style={{ height: 48, objectFit: "contain" }}
        />
      ),
    },
    {
      title: "Content",
      dataIndex: "content",
      key: "content",
    },
    {
      title: "Path",
      dataIndex: "path",
      key: "path",
    },
    {
      title: "External URL",
      dataIndex: "externalUrl",
      key: "externalUrl",
      render: (url) => (
        <a href={url} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div style={{ fontSize: "18px" }}>
          <EditOutlined
            style={{ color: "#f59e0b", marginRight: 16, cursor: "pointer" }}
            onClick={() => openModal(true, record)}
            title="Edit"
          />
          <DeleteOutlined
            style={{ color: "#dc2626", cursor: "pointer" }}
            onClick={() => confirmDelete(record)}
            title="Delete"
          />
        </div>
      ),
    },
  ];

  const paginatedData = logos.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="p-4 max-w-6xl mx-auto">
      {/* Show Current Active Logo */}
      {companyLogo && (
        <div className="mb-6 text-center">
          <h2 className="text-xl font-semibold mb-2">Current Active Logo</h2>
          <img
            src={companyLogo}
            alt="Current Active Logo"
            className="h-20 mx-auto object-contain border rounded p-2 bg-white"
          />
        </div>
      )}

      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-3xl font-bold text-cyan-600">Logos</h1>
        <Button type="primary" onClick={() => openModal(false)}>
          Add Logo
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={paginatedData.map((logo) => ({ ...logo, key: logo._id }))}
        loading={loading}
        pagination={false}
        locale={{ emptyText: "No logos found." }}
      />

      <div className="flex justify-end mt-4">
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={logos.length}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={showModal}
        title={isEditMode ? "Edit Logo" : "Add Logo"}
        onCancel={closeModal}
        footer={null}
        destroyOnClose
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full p-3 border rounded bg-white"
            required={!isEditMode}
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Preview"
              className="h-24 object-contain border rounded mx-auto"
              style={{ display: "block" }}
            />
          )}
          <input
            type="text"
            name="content"
            placeholder="Content"
            value={form.content}
            onChange={(e) =>
              setForm((f) => ({ ...f, content: e.target.value }))
            }
            className="w-full p-3 border rounded"
          />
          <input
            type="text"
            name="path"
            placeholder="Path"
            value={form.path}
            onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))}
            className="w-full p-3 border rounded"
          />
          <input
            type="text"
            name="externalUrl"
            placeholder="External URL"
            value={form.externalUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, externalUrl: e.target.value }))
            }
            className="w-full p-3 border rounded"
          />
          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-cyan-600 text-white py-3 rounded hover:bg-cyan-700 disabled:opacity-50"
          >
            {uploading
              ? "Uploading..."
              : isEditMode
              ? "Update Logo"
              : "Create Logo"}
          </button>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={!!logoToDelete}
        title="Delete Logo"
        onCancel={() => setLogoToDelete(null)}
        onOk={handleDelete}
        okText="Yes, Delete"
        okButtonProps={{ danger: true }}
        cancelText="Cancel"
        centered
      >
        <p>Are you sure you want to delete this logo?</p>
      </Modal>
    </div>
  );
}

export default LogoUpload;
