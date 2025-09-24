import React, { useEffect, useState } from "react";
import api from "../pages/baseUrl";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { Pagination, Table, Button, Modal, Upload, message } from "antd";

function Gallery() {
  const [images, setImages] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;
  const [statusDropdownId, setStatusDropdownId] = useState(null); // 👈 for dropdown toggle

  useEffect(() => {
    getAllGalleries();
  }, []);

  const getAllGalleries = async () => {
    try {
      const res = await api.get("/galleryGetAll");
      setImages(res.data.data || []);
    } catch (err) {
      console.error("Error fetching galleries", err);
      message.error("Error fetching galleries");
    }
  };

  // Handle file selection and generate preview urls
  const handleFileChange = ({ fileList }) => {
    // fileList is AntD Upload's file list, we filter only new files (originFileObj present)
    const newFiles = fileList
      .filter((file) => file.originFileObj)
      .map((file) => file.originFileObj);

    setSelectedFiles(newFiles);
    setPreviewImages(newFiles.map((f) => URL.createObjectURL(f)));
  };

  // Remove image from existing or selected files
  const handleImageRemove = (index, type) => {
    if (type === "existing") {
      setExistingImages((prev) => prev.filter((_, i) => i !== index));
    } else {
      setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
      setPreviewImages((prev) => prev.filter((_, i) => i !== index));
    }
  };

  // Submit handler for upload or update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (existingImages.length === 0 && selectedFiles.length === 0) {
      message.warning("Please add at least one image.");
      return;
    }
    setUploading(true);
    try {
      const uploadedUrls = [];
      for (let file of selectedFiles) {
        const formData = new FormData();
        formData.append("image", file);
        const uploadRes = await api.post("/uploadImage", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedUrls.push(uploadRes.data.imageUrl);
      }
      const finalImages = [...existingImages, ...uploadedUrls];
      if (editMode && editId) {
        await api.put("/galleryUpdate", { id: editId, images: finalImages });
        setSuccessMsg("Gallery updated successfully!");
        message.success("Gallery updated successfully!");
      } else {
        await api.post("/galleryCreate", { images: finalImages });
        setSuccessMsg("Gallery created successfully!");
        message.success("Gallery created successfully!");
      }
      setShowModal(false);
      getAllGalleries();
    } catch (err) {
      console.error("Upload error:", err);
      setErrorMsg("Error uploading images.");
      message.error("Error uploading images.");
    } finally {
      resetForm();
      setTimeout(() => {
        setSuccessMsg("");
        setErrorMsg("");
      }, 2000);
      setUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedFiles([]);
    setPreviewImages([]);
    setExistingImages([]);
    setEditId(null);
    setEditMode(false);
  };

  const handleEdit = (gallery) => {
    setEditMode(true);
    setEditId(gallery._id);
    setShowModal(true);
    setExistingImages(gallery.images);
    setSelectedFiles([]);
    setPreviewImages([]);
  };

  const handleDeleteConfirm = (id) => {
    setDeleteId(id);
    setDeleteConfirmModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete("/galleryDelete", { data: { id: deleteId } });
      setDeleteConfirmModal(false);
      getAllGalleries();
      setSuccessMsg("Gallery deleted successfully!");
      message.success("Gallery deleted successfully!");
    } catch (error) {
      console.error("Delete error", error);
      setErrorMsg("Error deleting gallery.");
      message.error("Error deleting gallery.");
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

  // Table columns config
  const columns = [
    {
      title: "Images",
      dataIndex: "images",
      key: "images",
      render: (imgs) => (
        <div className="flex flex-wrap gap-2">
          {imgs.map((img, i) => (
            <img
              key={i}
              src={img}
              alt="gallery"
              className="h-20 w-20 object-cover rounded border"
            />
          ))}
        </div>
      ),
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
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<EditOutlined style={{ color: "#f59e0b" }} />}
            onClick={() => handleEdit(record)}
            title="Edit"
          />
          <Button
            type="text"
            icon={<DeleteOutlined style={{ color: "#ef4444" }} />}
            onClick={() => handleDeleteConfirm(record._id)}
            title="Delete"
          />
        </div>
      ),
    },
  ];

  // Pagination change handler for AntD Table pagination
  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-cyan-600">Gallery</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          style={{ backgroundColor: "#223972" }}
          onClick={() => {
            setShowModal(true);
            resetForm();
          }}
        >
          Add Images
        </Button>
      </div>

      <Table
        rowKey={(record) => record._id}
        columns={columns}
        dataSource={images}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: images.length,
          showSizeChanger: false,
        }}
        onChange={handleTableChange}
        locale={{ emptyText: "No galleries found." }}
      />

      {/* Modal for add/edit gallery */}
      <Modal
        title={editMode ? "Update Gallery" : "Upload Images"}
        visible={showModal}
        onCancel={() => setShowModal(false)}
        footer={null}
        width={700}
      >
        <form onSubmit={handleSubmit}>
          <Upload
            multiple
            accept="image/*"
            beforeUpload={() => false} // Prevent auto upload
            fileList={selectedFiles.map((file, idx) => ({
              uid: idx,
              name: file.name,
              status: "done",
              url: previewImages[idx],
              originFileObj: file,
            }))}
            onChange={handleFileChange}
            listType="picture-card"
            onRemove={(file) => {
              const index = selectedFiles.findIndex(
                (f) => f.name === file.name && f.size === file.size
              );
              if (index > -1) handleImageRemove(index, "preview");
            }}
          >
            {selectedFiles.length >= 8 ? null : (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Upload</div>
              </div>
            )}
          </Upload>

          <div className="flex flex-wrap gap-2 mb-4">
            {existingImages.map((img, idx) => (
              <div
                key={idx}
                className="relative group"
                style={{ display: "inline-block" }}
              >
                <img
                  src={img}
                  alt="existing"
                  className="h-28 w-28 object-cover rounded border"
                />
                <Button
                  type="text"
                  size="small"
                  danger
                  shape="circle"
                  icon={<CloseOutlined />}
                  onClick={() => handleImageRemove(idx, "existing")}
                  style={{
                    position: "absolute",
                    top: 2,
                    right: 2,
                    backgroundColor: "rgba(0,0,0,0.5)",
                    color: "white",
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2">
            <Button onClick={() => setShowModal(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={uploading}
              disabled={uploading}
            >
              {editMode ? "Update" : "Submit"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        title="Confirm Deletion"
        visible={deleteConfirmModal}
        onCancel={() => setDeleteConfirmModal(false)}
        onOk={confirmDelete}
        okText="Yes, Delete"
        okButtonProps={{ danger: true }}
      >
        <p>Are you sure you want to delete this gallery?</p>
      </Modal>
    </div>
  );
}

export default Gallery;
