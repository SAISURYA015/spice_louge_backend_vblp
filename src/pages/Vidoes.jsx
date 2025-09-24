import React, { useEffect, useState, useRef } from "react";
import api from "./baseUrl";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { Table, Button, Modal, Upload, message, Spin } from "antd";

function Vidoes() {
  const [videosData, setVideosData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [existingVideos, setExistingVideos] = useState([]);

  const [uploading, setUploading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const formChangedRef = useRef(false);

  // Fetch and set video galleries
  const getAllVideos = async () => {
    setLoading(true);
    try {
      const res = await api.get("/getAllGalleryVideos");
      const formatted = (res.data.data || []).map((item) => ({
        ...item,
        videos: item.videos ? item.videos.split(",") : [],
      }));
      setVideosData(formatted);
    } catch (err) {
      message.error("Error fetching videos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllVideos();
  }, []);

  useEffect(() => {
    return () => {
      if (previewVideo) URL.revokeObjectURL(previewVideo);
    };
  }, [previewVideo]);

  const handleFileChange = ({ fileList }) => {
    const file = fileList[0]?.originFileObj;
    if (!file) return;
    if (previewVideo) URL.revokeObjectURL(previewVideo);
    setSelectedFile(file);
    setPreviewVideo(URL.createObjectURL(file));
    formChangedRef.current = true;
  };

  const handleVideoRemove = (type, idx = null) => {
    if (type === "existing") {
      setExistingVideos((prev) => prev.filter((_, i) => i !== idx));
      formChangedRef.current = true;
    } else {
      if (previewVideo) URL.revokeObjectURL(previewVideo);
      setSelectedFile(null);
      setPreviewVideo(null);
      formChangedRef.current = true;
    }
  };

  const resetForm = () => {
    if (previewVideo) URL.revokeObjectURL(previewVideo);
    setSelectedFile(null);
    setPreviewVideo(null);
    setExistingVideos([]);
    setEditId(null);
    setEditMode(false);
    formChangedRef.current = false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (existingVideos.length === 0 && !selectedFile) {
      return message.warning("Please add at least one video.");
    }
    setUploading(true);
    try {
      let uploadedVideoUrl = "";

      if (selectedFile) {
        const formData = new FormData();
        formData.append("video", selectedFile);
        const res = await api.post("/uploadVideo", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data.videoUrl) {
          uploadedVideoUrl = res.data.videoUrl;
        } else {
          message.error("Video upload failed.");
          setUploading(false);
          return;
        }
      }

      const allUrls = [...existingVideos];
      if (uploadedVideoUrl) allUrls.push(uploadedVideoUrl);
      const videosString = allUrls.join(",");

      if (editMode && editId) {
        await api.put("/updateGalleryVideo", {
          id: editId,
          videos: videosString,
        });
        message.success("Gallery updated successfully!");
      } else {
        await api.post("/createVideoGallery", { videos: videosString });
        message.success("Gallery created successfully!");
      }

      await getAllVideos(); // Ensure newly created gallery appears immediately
      resetForm();
      setShowModal(false);
    } catch (err) {
      console.error(err);
      message.error("Error uploading or saving video.");
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (record) => {
    setEditMode(true);
    setEditId(record._id);
    setShowModal(true);
    setExistingVideos(record.videos);
    setSelectedFile(null);
    setPreviewVideo(null);
    formChangedRef.current = false;
  };

  const handleDeleteConfirm = (id) => {
    setDeleteId(id);
    setDeleteConfirmModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete("/deleteGalleryVideo", { data: { id: deleteId } });
      await getAllVideos();
      message.success("Gallery deleted successfully!");
    } catch {
      message.error("Error deleting gallery.");
    } finally {
      setDeleteConfirmModal(false);
    }
  };

  const handleModalClose = () => {
    if (formChangedRef.current) {
      Modal.confirm({
        title: "Discard changes?",
        content: "You have unsaved changes. Are you sure?",
        okText: "Discard",
        cancelText: "Cancel",
        onOk: () => {
          resetForm();
          setShowModal(false);
        },
      });
    } else {
      resetForm();
      setShowModal(false);
    }
  };

  const columns = [
    {
      title: "Videos",
      dataIndex: "videos",
      render: (urls) => (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {urls.map((url, i) => (
            <video
              key={i}
              src={url}
              controls
              style={{ width: 150, height: 80, objectFit: "cover" }}
              preload="metadata"
            />
          ))}
        </div>
      ),
    },
    {
      title: "Actions",
      render: (_, record) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              setDeleteId(record._id);
              setDeleteConfirmModal(true);
            }}
          />
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <h2>Video Gallery</h2>
        <Button
          icon={<PlusOutlined />}
          type="primary"
          onClick={() => (resetForm(), setShowModal(true))}
        >
          Add Videos
        </Button>
      </div>

      {loading ? (
        <Spin />
      ) : (
        <Table
          rowKey="_id"
          dataSource={videosData}
          columns={columns}
          pagination={{ pageSize: 4 }}
        />
      )}

      <Modal
        title={editMode ? "Update Gallery" : "Upload Videos"}
        open={showModal}
        onCancel={handleModalClose}
        footer={null}
        width={700}
      >
        <form onSubmit={handleSubmit}>
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 20,
            }}
          >
            {existingVideos.map((url, idx) => (
              <div key={idx} style={{ position: "relative" }}>
                <video
                  src={url}
                  controls
                  style={{ width: 240, height: 140, objectFit: "cover" }}
                  preload="metadata"
                />
                <Button
                  type="text"
                  size="small"
                  danger
                  shape="circle"
                  icon={<CloseOutlined />}
                  onClick={() => handleVideoRemove("existing", idx)}
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    backgroundColor: "rgba(0,0,0,0.5)",
                    color: "white",
                  }}
                />
              </div>
            ))}
          </div>

          <Upload
            accept="video/*"
            beforeUpload={() => false}
            maxCount={1}
            onChange={handleFileChange}
            fileList={
              selectedFile
                ? [
                    {
                      uid: "1",
                      name: selectedFile.name,
                      status: "done",
                      url: previewVideo,
                      originFileObj: selectedFile,
                    },
                  ]
                : []
            }
            listType="picture-card"
            onRemove={() => handleVideoRemove("preview")}
          >
            {!selectedFile && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Upload</div>
              </div>
            )}
          </Upload>

          <div style={{ marginTop: 24, textAlign: "right" }}>
            <Button onClick={handleModalClose} style={{ marginRight: 8 }}>
              Cancel
            </Button>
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

      <Modal
        open={deleteConfirmModal}
        title="Delete Gallery?"
        onCancel={() => setDeleteConfirmModal(false)}
        onOk={confirmDelete}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        Are you sure you want to delete this gallery?
      </Modal>
    </div>
  );
}

export default Vidoes;
