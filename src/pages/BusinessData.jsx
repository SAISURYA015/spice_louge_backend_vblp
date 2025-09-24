import React, { useEffect, useState } from "react";
import api from "./baseUrl";

function BusinessData() {
  const [data, setData] = useState([]);
  const [editItem, setEditItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: "",
    mainTitle: "",
    mainContent: "",
    img: "",
    title: "",
    content: "",
    imageFile: null,
    imagePreview: "",
  });

  const getAllBusinessData = async () => {
    try {
      const response = await api.get("/getAllBusinessStrengthData");
      setData(response.data.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    getAllBusinessData();
  }, []);

  const openEditModal = (item) => {
    setEditItem(item._id);
    setForm({
      id: item._id,
      mainTitle: item.mainTitle,
      mainContent: item.mainContent,
      img: item.img,
      title: item.title,
      content: item.content,
      imageFile: null,
      imagePreview: item.img,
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
        mainTitle: form.mainTitle,
        mainContent: form.mainContent,
        img: imageUrl,
        title: form.title,
        content: form.content,
      };
      await api.put("/updateBusinessStrength", payload);
      closeModal();
      getAllBusinessData();
    } catch (err) {
      console.error("Update failed:", err);
    }
  };
  
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Business Data</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Main Title</th>
              <th className="px-4 py-2">Main Content</th>
              <th className="px-4 py-2">Image</th>
              <th className="px-4 py-2">Title</th>
              <th className="px-4 py-2">Content</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item._id} className="text-center border-t">
                <td className="px-4 py-2">{item.mainTitle}</td>
                <td className="px-4 py-2">{item.mainContent}</td>
                <td className="px-4 py-2">
                  <img
                    src={item.img}
                    alt="Business"
                    className="h-12 mx-auto object-cover"
                  />
                </td>
                <td className="px-4 py-2 font-bold">{item.title}</td>
                <td className="px-4 py-2">{item.content}</td>
                <td className="px-4 py-2">
                  <button
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                    onClick={() => openEditModal(item)}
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
          <div className="bg-white w-full max-w-2xl p-6 rounded shadow-md relative">
            <h2 className="text-xl font-semibold mb-4">Edit Business Data</h2>
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block mb-1 font-medium">Main Title</label>
                <input
                  type="text"
                  name="mainTitle"
                  value={form.mainTitle}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1 font-medium">Main Content</label>
                <input
                  type="text"
                  name="mainContent"
                  value={form.mainContent}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2 rounded"
                />
              </div>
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
              <div className="flex items-end">
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="ml-4 text-gray-600 hover:underline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BusinessData;
