import React, { useEffect, useState } from "react";
import { Table } from "antd";
import { EditOutlined } from "@ant-design/icons";
import api from "./baseUrl";

function BrandUpload() {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: "",
    title: "",
    content: "",
    imageFile: null,
    imagePreview: "",
  });
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState("create");

  const getAllHomeData = async () => {
    try {
      const res = await api.get("/getAllHomeAbout");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    getAllHomeData();
  }, []);

  const openModal = () => {
    console.log("add home");

    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imageFile") {
      const file = files[0];
      setForm((f) => ({
        ...f,
        imageFile: file,
        imagePreview: URL.createObjectURL(file),
      }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = form.imagePreview;
      if (form.imageFile) {
        const uploadData = new FormData();
        uploadData.append("image", form.imageFile);
        const uploadRes = await api.post("/uploadImage", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        image: imageUrl,
        items: [
          {
            title: form.title,
            content: form.content,
          },
        ],
      };

      if (mode === "create") {
        await api.post("/createHomeAbout", payload);
      } else {
        payload.id = form.id;
        await api.put("/updateHomeAbout", payload);
      }

      getAllHomeData();
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const tableData = data.flatMap((entry) => {
    // console.log(entry, "entry");
    return entry.items.map((item, index) => {
      // console.log(item, "item");
      return {
        key: `${entry._id}-${index}`,
        image: entry.image,
        title: item.title,
        content: item.content,
        entry,
        item,
      };
    });
  });

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Content",
      dataIndex: "content",
      key: "content",
    },
    {
      title: "Actions",
      key: "actions",
    },
  ];

  return (
    <>
      <div className="p-6">
        {/* home baner header */}
        <div className="grid grid-cols-2 bg-amber-600 justify-center items-center px-8">
          <h2 className="text-2xl pt-3">Home Banner</h2>
          <div className="flex justify-end cursor-pointer">
            <button
              onClick={() => openModal()}
              className="bg-blue-700 text-white p-2"
            >
              Add Home
            </button>
          </div>
        </div>
        {/* Table */}
        <Table
          columns={columns}
          dataSource={tableData}
          pagination={{ pageSize: 5 }}
          className="bg-gray-200 shadow rounded"
        />

        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg w-full max-w-4xl p-6 overflow-auto max-h-[90vh]">
              <h2>Add Home Banner</h2>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-10">
                  <div className="flex flex-col gap-3">
                    <label>Title</label>
                    <input
                      onChange={handleChange}
                      type="text"
                      placeholder="Title"
                    />
                  </div>
                  <div className="flex flex-col">
                    <label>Description</label>
                    <input type="text" placeholder="Description" />
                  </div>
                  <div className="flex flex-col gap-3">
                    <label>Image</label>
                    <input
                      onChange={handleChange}
                      name="imageFile"
                      type="file"
                    />

                    <img src="" alt="preview" />
                  </div>
                  <div className="flex gap-5">
                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="bg-gray-400 cursor-pointer px-4 py-1 border-2 rounded-2xl"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={saving}
                      className="bg-gray-400 cursor-pointer px-4 py-1 border-2 rounded-2xl"
                    >
                      {saving ? "Uploading" : "upload"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default BrandUpload;
