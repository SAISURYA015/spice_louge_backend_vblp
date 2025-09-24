import React, { useEffect, useState } from "react";
import api from "./baseUrl";
import { FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import { Table, Pagination, Button, Modal, Input, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";

function News_Events() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    heading: "",
    pdfFile: null,
    pdfUrl: "",
    pdfName: "",
  });
  const [createSaving, setCreateSaving] = useState(false);
  const [createFormError, setCreateFormError] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    id: "",
    heading: "",
    pdfFile: null,
    existingPdfUrl: "",
    pdfName: "",
  });
  const [editSaving, setEditSaving] = useState(false);
  const [editFormError, setEditFormError] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;

  // Fetch all entries (for now all at once, then paginate locally)
  const getAll = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await api.get("/GetAllNewsAndArticles");
      setData(res.data.data || []);
    } catch {
      setErrorMessage("Failed to load news & events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAll();
  }, []);

  // Pagination data slice
  const paginatedData = data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Ant Design table columns
  const columns = [
    {
      title: "Heading",
      dataIndex: "heading",
      key: "heading",
    },
    {
      title: "PDF",
      key: "pdf",
      render: (_, record) => {
        const pdfObj = record.title?.[0];
        return pdfObj && pdfObj.pdf ? (
          <a href={pdfObj.pdf} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
            {pdfObj.pdfName}
          </a>
        ) : (
          "No PDF"
        );
      },
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (text) => new Date(text).toLocaleDateString(),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <div className="flex gap-3">
          <Button
            type="link"
            onClick={() => openEditModal(record)}
            icon={<FaEdit />}
          />
          <Button
            type="link"
            danger
            onClick={() => openDeleteModal(record)}
            icon={<FaTrash />}
          />
        </div>
      ),
    },
  ];

  // Upload helper function used for both create and edit forms
  const uploadPdfFile = async (file, onSuccess, onError, isEdit = false) => {
    const formData = new FormData();
    formData.append("pdf", file);
    try {
      if (isEdit) {
        isEdit && setEditSaving(true);
      } else {
        setCreateSaving(true);
      }
      const uploadRes = await api.post("/upload-pdf", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const fileUrl = uploadRes.data.fileUrl;
      if (!fileUrl) throw new Error("Upload failed");
      onSuccess(fileUrl);
    } catch {
      onError("Failed to upload PDF file");
    } finally {
      if (isEdit) {
        setEditSaving(false);
      } else {
        setCreateSaving(false);
      }
    }
  };

  // Handlers for Create Form upload
  const handleCreateUpload = {
    beforeUpload: (file) => {
      if (file.type !== "application/pdf") {
        message.error("You can only upload PDF files!");
        return Upload.LIST_IGNORE;
      }
      uploadPdfFile(
        file,
        (url) => {
          setCreateForm((prev) => ({
            ...prev,
            pdfFile: file,
            pdfUrl: url,
            pdfName: file.name,
          }));
          message.success("PDF uploaded successfully");
        },
        (err) => {
          setCreateFormError(err);
          setCreateForm((prev) => ({
            ...prev,
            pdfFile: null,
            pdfUrl: "",
            pdfName: "",
          }));
        }
      );
      return false; // prevent default upload
    },
    multiple: false,
    showUploadList: false,
  };

  // Handlers for Edit Form upload
  const handleEditUpload = {
    beforeUpload: (file) => {
      if (file.type !== "application/pdf") {
        message.error("You can only upload PDF files!");
        return Upload.LIST_IGNORE;
      }
      uploadPdfFile(
        file,
        (url) => {
          setEditForm((prev) => ({
            ...prev,
            pdfFile: file,
            existingPdfUrl: url,
            pdfName: file.name,
          }));
          message.success("PDF uploaded successfully");
        },
        (err) => {
          setEditFormError(err);
          setEditForm((prev) => ({
            ...prev,
            pdfFile: null,
            existingPdfUrl: "",
            pdfName: "",
          }));
        },
        true
      );
      return false; // prevent default upload
    },
    multiple: false,
    showUploadList: false,
  };

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const { heading, pdfUrl, pdfName } = createForm;
    if (!heading || !pdfUrl || !pdfName) {
      setCreateFormError("All fields including PDF upload are required");
      return;
    }
    try {
      setCreateSaving(true);
      setCreateFormError("");
      await api.post("/CreateNewsAndArticles", {
        heading,
        title: [{ pdf: pdfUrl, pdfName }],
      });
      await getAll();
      setShowCreateModal(false);
      setCreateForm({ heading: "", pdfFile: null, pdfUrl: "", pdfName: "" });
      message.success("Created successfully");
    } catch {
      setCreateFormError("Failed to create entry");
    } finally {
      setCreateSaving(false);
    }
  };

  const openEditModal = (item) => {
    const firstPdf = item.title?.[0] || { pdf: "", pdfName: "" };
    setEditForm({
      id: item._id,
      heading: item.heading,
      pdfFile: null,
      existingPdfUrl: firstPdf.pdf,
      pdfName: firstPdf.pdfName,
    });
    setEditFormError("");
    setShowEditModal(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const { id, heading, existingPdfUrl, pdfName } = editForm;
    if (!heading || !existingPdfUrl || !pdfName) {
      setEditFormError("All fields including PDF upload are required");
      return;
    }
    try {
      setEditSaving(true);
      setEditFormError("");
      await api.put("/UpdateNewsAndArticles", {
        id,
        heading,
        title: [{ pdf: existingPdfUrl, pdfName }],
      });
      await getAll();
      setShowEditModal(false);
      setEditForm({
        id: "",
        heading: "",
        pdfFile: null,
        existingPdfUrl: "",
        pdfName: "",
      });
      message.success("Updated successfully");
    } catch {
      setEditFormError("Failed to update entry");
    } finally {
      setEditSaving(false);
    }
  };

  const openDeleteModal = (item) => {
    setSelectedItem(item);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!selectedItem?._id) return;
    try {
      setLoading(true);
      await api.delete("/DeleteNewsAndArticles", {
        data: { id: selectedItem._id },
      });
      await getAll();
      setShowDeleteModal(false);
      setSelectedItem(null);
      message.success("Deleted successfully");
    } catch {
      message.error("Failed to delete entry");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-semibold">News & Events</h1>
        <Button
          type="primary"
          style={{ backgroundColor: "#223972" }}
          onClick={() => {
            setCreateFormError("");
            setCreateForm({
              heading: "",
              pdfFile: null,
              pdfUrl: "",
              pdfName: "",
            });
            setShowCreateModal(true);
          }}
        >
          Add Data
        </Button>
      </div>

      {errorMessage && (
        <p className="text-red-600 font-semibold mb-4">{errorMessage}</p>
      )}

      <Table
        columns={columns}
        dataSource={paginatedData}
        loading={loading}
        rowKey={(record) => record._id}
        pagination={false}
      />

      <div className="flex justify-end mt-6">
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={data.length}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>

      {/* Create Modal */}
      <Modal
        title="New News/Event"
        visible={showCreateModal}
        onCancel={() => setShowCreateModal(false)}
        footer={null}
        destroyOnClose
      >
        <form onSubmit={handleCreateSubmit} className="flex flex-col gap-4">
          <Input
            name="heading"
            placeholder="Heading"
            value={createForm.heading}
            onChange={handleCreateChange}
            required
          />
          <Upload {...handleCreateUpload}>
            <Button icon={<UploadOutlined />}>Upload PDF</Button>
          </Upload>
          {createSaving && <p className="text-sm text-gray-500">Uploading...</p>}
          {createForm.pdfName && (
            <p className="text-sm text-green-700 font-semibold">
              {createForm.pdfName} uploaded
            </p>
          )}
          {createFormError && (
            <p className="text-red-600 text-sm">{createFormError}</p>
          )}
          <Button
            type="primary"
            htmlType="submit"
            loading={createSaving}
            disabled={createSaving}
          >
            Create
          </Button>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title="Edit News/Event"
        visible={showEditModal}
        onCancel={() => setShowEditModal(false)}
        footer={null}
        destroyOnClose
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
          <Input
            name="heading"
            placeholder="Heading"
            value={editForm.heading}
            onChange={handleEditChange}
            required
          />
          <Upload {...handleEditUpload}>
            <Button icon={<UploadOutlined />}>Upload PDF</Button>
          </Upload>
          {editSaving && <p className="text-sm text-gray-500">Uploading...</p>}
          {editForm.pdfName && (
            <p className="text-sm text-green-700 font-semibold">
              {editForm.pdfName} uploaded
            </p>
          )}
          {editFormError && (
            <p className="text-red-600 text-sm">{editFormError}</p>
          )}
          <Button
            type="primary"
            htmlType="submit"
            loading={editSaving}
            disabled={editSaving}
          >
            Update
          </Button>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title="Delete News/Event"
        visible={showDeleteModal}
        onCancel={() => setShowDeleteModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>,
          <Button
            key="delete"
            type="primary"
            danger
            onClick={handleDelete}
            loading={loading}
          >
            Delete
          </Button>,
        ]}
      >
        <p>
          Are you sure you want to delete “
          <strong>{selectedItem?.heading}</strong>”?
        </p>
      </Modal>
    </div>
  );
}

export default News_Events;