import React, { useEffect, useState } from "react";
import { Table, Pagination, Modal, Button, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import api from "./baseUrl";

function ShareholderReport() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedReport, setSelectedReport] = useState(null);

  const [createForm, setCreateForm] = useState({
    shareHolderTitle: "",
    year: "",
    pdfFile: null,
    pdfUrl: "",
    pdfName: "",
  });

  const [editForm, setEditForm] = useState({
    id: "",
    shareHolderTitle: "",
    year: "",
    pdfFile: null,
    existingPdfUrl: "",
    pdfName: "",
    yearId: "",
  });

  const [createSaving, setCreateSaving] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [createFormError, setCreateFormError] = useState("");
  const [editFormError, setEditFormError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    getAllReports();
  }, []);

  const getAllReports = async () => {
    setLoading(true);
    try {
      const res = await api.get("/GetAllShareHolderReports");
      setData(res.data.data || []);
    } catch {
      setErrorMessage("Failed to load shareholder reports.");
    } finally {
      setLoading(false);
    }
  };

  // Upload handler used in both create and edit
  const handlePdfUpload = async (file, setForm) => {
    const formData = new FormData();
    formData.append("pdf", file);
    try {
      const res = await api.post("/upload-pdf", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const fileUrl = res?.data?.fileUrl;
      if (!fileUrl) throw new Error("Upload failed");
      setForm((prev) => ({
        ...prev,
        pdfFile: file,
        pdfUrl: fileUrl,
        existingPdfUrl: fileUrl,
        pdfName: file.name,
      }));
      message.success("PDF uploaded successfully.");
    } catch {
      message.error("PDF upload failed.");
    }
  };

  const handleCreateSubmit = async () => {
    const { shareHolderTitle, year, pdfUrl, pdfName } = createForm;
    if (!shareHolderTitle || !year || !pdfUrl || !pdfName) {
      setCreateFormError("All fields including PDF are required");
      return;
    }

    try {
      setCreateSaving(true);
      await api.post("/createShareHolderResult", {
        shareHolderTitle,
        years: [{ year, pdfs: [{ pdf: pdfUrl, pdfName }] }],
      });
      await getAllReports();
      setShowCreateModal(false);
      resetCreateForm();
    } catch {
      setCreateFormError("Failed to create shareholder report");
    } finally {
      setCreateSaving(false);
    }
  };

  const handleEditSubmit = async () => {
    const { id, shareHolderTitle, year, existingPdfUrl, pdfName } = editForm;
    if (!shareHolderTitle || !year || !existingPdfUrl || !pdfName) {
      setEditFormError("All fields including PDF are required");
      return;
    }

    try {
      setEditSaving(true);
      await api.put("/updateShareHolderResult", {
        id,
        shareHolderTitle,
        years: [{ year, pdfs: [{ pdf: existingPdfUrl, pdfName }] }],
      });
      await getAllReports();
      setShowEditModal(false);
    } catch {
      setEditFormError("Failed to update shareholder report");
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedReport?._id) return;
    try {
      setLoading(true);
      await api.delete("/DeleteShareHolderReport", {
        data: { id: selectedReport._id },
      });
      await getAllReports();
      setShowDeleteModal(false);
      setSelectedReport(null);
    } catch {
      message.error("Failed to delete report");
    } finally {
      setLoading(false);
    }
  };

  const resetCreateForm = () => {
    setCreateForm({
      shareHolderTitle: "",
      year: "",
      pdfFile: null,
      pdfUrl: "",
      pdfName: "",
    });
    setCreateFormError("");
  };

  const openEditModal = (report) => {
    const firstYear = report.years?.[0];
    const firstPdf = firstYear?.pdfs?.[0] || {};
    setEditForm({
      id: report._id,
      shareHolderTitle: report.shareHolderTitle,
      year: firstYear?.year || "",
      pdfFile: null,
      existingPdfUrl: firstPdf?.pdf || "",
      pdfName: firstPdf?.pdfName || "",
      yearId: firstYear?._id || "",
    });
    setEditFormError("");
    setShowEditModal(true);
  };

  const paginatedData = data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const columns = [
    {
      title: "Title",
      dataIndex: "shareHolderTitle",
      key: "title",
    },
    {
      title: "Year",
      key: "year",
      render: (_, record) => record.years?.[0]?.year || "-",
    },
    {
      title: "PDF",
      key: "pdf",
      render: (_, record) => {
        const pdf = record.years?.[0]?.pdfs?.[0];
        return pdf?.pdf ? (
          <a href={pdf.pdf} target="_blank" rel="noreferrer">
            {pdf.pdfName || "View PDF"}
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
          <FaEdit
            className="text-blue-600 cursor-pointer"
            onClick={() => openEditModal(record)}
          />
          <FaTrash
            className="text-red-600 cursor-pointer"
            onClick={() => {
              setSelectedReport(record);
              setShowDeleteModal(true);
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">Shareholder Report</h2>
        <Button
          type="primary"
          style={{ backgroundColor: "#223972" }}
          onClick={() => {
            resetCreateForm();
            setShowCreateModal(true);
          }}
        >
          Add Shareholder Report
        </Button>
      </div>

      {errorMessage && <p className="text-red-600">{errorMessage}</p>}

      <Table
        columns={columns}
        dataSource={paginatedData}
        rowKey="_id"
        loading={loading}
        pagination={false}
      />

      <div className="flex justify-end mt-4">
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={data.length}
          onChange={setCurrentPage}
        />
      </div>

      {/* Create Modal */}
      <Modal
        open={showCreateModal}
        title="New Shareholder Report"
        onCancel={() => setShowCreateModal(false)}
        onOk={handleCreateSubmit}
        confirmLoading={createSaving}
        okText="Create"
      >
        <input
          type="text"
          placeholder="Title"
          value={createForm.shareHolderTitle}
          onChange={(e) =>
            setCreateForm((prev) => ({
              ...prev,
              shareHolderTitle: e.target.value,
            }))
          }
          className="w-full mb-3 p-2 border rounded"
        />
        <input
          type="text"
          placeholder="Year"
          value={createForm.year}
          onChange={(e) =>
            setCreateForm((prev) => ({ ...prev, year: e.target.value }))
          }
          className="w-full mb-3 p-2 border rounded"
        />
        <Upload
          beforeUpload={(file) => {
            handlePdfUpload(file, setCreateForm);
            return false;
          }}
          showUploadList={false}
        >
          <Button icon={<UploadOutlined />}>Upload PDF</Button>
        </Upload>
        {createForm.pdfName && (
          <p className="text-green-700 mt-2">{createForm.pdfName}</p>
        )}
        {createFormError && (
          <p className="text-red-600 mt-2">{createFormError}</p>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={showEditModal}
        title="Edit Shareholder Report"
        onCancel={() => setShowEditModal(false)}
        onOk={handleEditSubmit}
        confirmLoading={editSaving}
        okText="Update"
      >
        <input
          type="text"
          placeholder="Title"
          value={editForm.shareHolderTitle}
          onChange={(e) =>
            setEditForm((prev) => ({
              ...prev,
              shareHolderTitle: e.target.value,
            }))
          }
          className="w-full mb-3 p-2 border rounded"
        />
        <input
          type="text"
          placeholder="Year"
          value={editForm.year}
          onChange={(e) =>
            setEditForm((prev) => ({ ...prev, year: e.target.value }))
          }
          className="w-full mb-3 p-2 border rounded"
        />
        <Upload
          beforeUpload={(file) => {
            handlePdfUpload(file, setEditForm);
            return false;
          }}
          showUploadList={false}
        >
          <Button icon={<UploadOutlined />}>Upload New PDF</Button>
        </Upload>
        {editForm.pdfName && (
          <p className="text-green-700 mt-2">{editForm.pdfName}</p>
        )}
        {editFormError && <p className="text-red-600 mt-2">{editFormError}</p>}
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={showDeleteModal}
        title="Delete Report"
        onCancel={() => setShowDeleteModal(false)}
        onOk={handleDelete}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        <p>
          Are you sure you want to delete{" "}
          <strong>{selectedReport?.shareHolderTitle}</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default ShareholderReport;
