import React, { useEffect, useState } from "react";
import api from "./baseUrl";

function BannersInfo() {
  const [data, setData] = useState([]);
  const [editItem, setEditItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: "",
    image: "",
    title: "",
    content: "",
    imageFile: null,
    imagePreview: "",
  });

  const getSustainBanners = async () => {
    try {
      const response = await api.get("/getSustainBanners");
      setData(response.data.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    getSustainBanners();
  }, []);

  const openEditModal = (item) => {
    setEditItem(item._id);
    setForm({
      id: item._id,
      image: item.image,
      title: item.title,
      content: item.content,
      imageFile: null,
      imagePreview: item.image,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditItem(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setForm((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    }));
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
        id: form.id,
        image: imageUrl,
        title: form.title,
        content: form.content,
      };

      await api.put("/updateSustainBanner", payload);
      closeModal();
      getSustainBanners();
    } catch (err) {
      console.error("Update failed:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Sustain Banners</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Image</th>
              <th className="px-4 py-2">Title</th>
              <th className="px-4 py-2">Content</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item._id} className="text-center border-t">
                <td className="px-4 py-2">
                  <img
                    src={item.image}
                    alt="Banner"
                    className="h-12 w-auto mx-auto object-cover"
                  />
                </td>
                <td className="px-4 py-2">{item.title}</td>
                <td className="px-4 py-2">{item.content}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => openEditModal(item)}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-xl p-6 rounded shadow-md relative">
            <h2 className="text-xl font-semibold mb-4">Edit Banner</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1 font-medium">Title</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Content</label>
                <input
                  type="text"
                  name="content"
                  value={form.content}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full"
                />
                {form.imagePreview && (
                  <img
                    src={form.imagePreview}
                    alt="Preview"
                    className="h-24 mt-2 rounded object-cover"
                  />
                )}
              </div>
              <div className="flex justify-end items-center gap-4 mt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-gray-600 hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`px-4 py-2 rounded text-white ${
                    saving ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {saving ? "Saving..." : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BannersInfo;
