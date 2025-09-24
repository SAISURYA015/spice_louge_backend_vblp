import React, { useState, useEffect } from "react";
import api from "../pages/baseUrl";
import { Table, Button, Modal, Input, Select, Upload, message } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  UploadOutlined,
} from "@ant-design/icons";

const { Option } = Select;

const SpiceFooters = () => {
  const [footers, setFooters] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [socialMediaLinks, setSocialMediaLinks] = useState([
    { platform: "", url: "" },
  ]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBrands();
    fetchFooters();
  }, []);

  const fetchBrands = async () => {
    try {
      const res = await api.get("/brandsGetAll");
      setBrands(res.data.data);
    } catch {
      message.error("Failed to load brands.");
    }
  };

  const fetchFooters = async () => {
    setLoading(true);
    try {
      const res = await api.get("/getAllBrandFooterImages");
      setFooters(res.data.data);
    } catch {
      message.error("Failed to load footers.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = ({ file }) => {
    if (file.originFileObj) {
      setImageFile(file.originFileObj);
      setImagePreview(URL.createObjectURL(file.originFileObj));
    }
  };

  const handleAddSocial = () => {
    setSocialMediaLinks([...socialMediaLinks, { platform: "", url: "" }]);
  };

  const handleSocialChange = (index, field, value) => {
    const updatedLinks = [...socialMediaLinks];
    updatedLinks[index][field] = value;
    setSocialMediaLinks(updatedLinks);
  };

  const resetForm = () => {
    setSelectedBrand("");
    setImageFile(null);
    setImagePreview(null);
    setPhone("");
    setEmail("");
    setSocialMediaLinks([{ platform: "", url: "" }]);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedBrand || !phone || !email) {
      message.error("Please fill all required fields.");
      return;
    }

    try {
      let imageUrl = imagePreview;
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await api.post("/uploadImage", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl =
          uploadRes.data.imageUrl || uploadRes.data.logo || imagePreview;
      }

      const payload = {
        brandId: selectedBrand,
        image: imageUrl,
        phone,
        email,
        socialMediaLinks,
      };

      if (editId) {
        await api.put("/updateBrandFooterImage", { id: editId, ...payload });
        message.success("Footer updated successfully!");
      } else {
        await api.post("/createBrandFooterImage", payload);
        message.success("Footer created successfully!");
      }

      setShowModal(false);
      resetForm();
      fetchFooters();
    } catch {
      message.error("Something went wrong.");
    }
  };

  const handleEdit = (footer) => {
    setSelectedBrand(footer.brandId?._id || footer.brandId);
    setImagePreview(footer.image);
    setPhone(footer.phone);
    setEmail(footer.email);
    setSocialMediaLinks(footer.socialMediaLinks || [{ platform: "", url: "" }]);
    setEditId(footer._id);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    Modal.confirm({
      title: "Are you sure you want to delete this footer?",
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        try {
          await api.delete("/deleteBrandFooterImage", { data: { id } });
          message.success("Deleted successfully");
          fetchFooters();
        } catch {
          message.error("Deletion failed");
        }
      },
    });
  };

  const columns = [
    {
      title: "Brand",
      dataIndex: ["brandId", "title"],
      key: "brand",
      render: (_, record) => record.brandId?.title || "N/A",
    },
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image) => (
        <img
          src={image}
          alt="Footer"
          style={{ height: 60, objectFit: "cover" }}
        />
      ),
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    // {
    //   title: "Social Links",
    //   dataIndex: "socialMediaLinks",
    //   key: "socialLinks",
    //   render: (links) =>
    //     links?.map((link, i) => (
    //       <div key={i}>
    //         <strong>{link.platform}:</strong>{" "}
    //         <a
    //           href={link.url}
    //           target="_blank"
    //           rel="noreferrer"
    //           className="text-blue-600 underline"
    //         >
    //           {link.url}
    //         </a>
    //       </div>
    //     )),
    // },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Button
            type="link"
            icon={<DeleteOutlined />}
            danger
            onClick={() => handleDelete(record._id)}
          />
        </>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Brand Footers</h2>
        <Button
          type="primary"
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          icon={<PlusOutlined />}
          style={{ backgroundColor: "#223972", borderColor: "#223972" }}
        >
          Add Footer
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={footers}
        rowKey={(record) => record._id}
        loading={loading}
        pagination={{ pageSize: 5 }}
      />

      {showModal && (
        <Modal
          title={editId ? "Edit Footer" : "Add Footer"}
          visible={showModal}
          onCancel={() => setShowModal(false)}
          footer={null}
          destroyOnClose
          width={700}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col md:flex-row md:space-x-4">
              <div className="flex-1">
                <label className="font-medium mb-1 block">Brand</label>
                <Select
                  showSearch
                  value={selectedBrand}
                  onChange={setSelectedBrand}
                  placeholder="Select Brand"
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  style={{ width: "100%" }}
                  required
                >
                  {brands.map((b) => (
                    <Option key={b._id} value={b._id}>
                      {b.title}
                    </Option>
                  ))}
                </Select>
              </div>

              <div className="flex-1">
                <label className="font-medium mb-1 block">Phone</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="flex-1">
                <label className="font-medium mb-1 block">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Upload
                accept="image/*"
                beforeUpload={() => false} // prevent automatic upload
                onChange={handleImageChange}
                showUploadList={false}
              >
                <Button icon={<UploadOutlined />}>Select Footer Image</Button>
              </Upload>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ height: 60, borderRadius: 4, objectFit: "cover" }}
                />
              )}
            </div>

            <div>
              <label className="font-medium mb-2 block">
                Social Media Links
              </label>
              {socialMediaLinks.map((link, index) => (
                <div key={index} className="flex space-x-2 mb-3">
                  <Input
                    placeholder="Platform"
                    value={link.platform}
                    onChange={(e) =>
                      handleSocialChange(index, "platform", e.target.value)
                    }
                    required
                  />
                  <Input
                    placeholder="URL"
                    value={link.url}
                    onChange={(e) =>
                      handleSocialChange(index, "url", e.target.value)
                    }
                    required
                  />
                </div>
              ))}
              <Button type="dashed" onClick={handleAddSocial} block>
                + Add More
              </Button>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              block
              style={{ marginTop: 16 }}
            >
              {editId ? "Update Footer" : "Create Footer"}
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default SpiceFooters;
