import React, { useEffect, useState } from "react";
import api from "../pages/baseUrl";

const initialForm = {
  id: null,
  logo: "",
};

function LogoUpload() {
  const [form, setForm] = useState(initialForm);
  const [logos, setLogos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [logoToDelete, setLogoToDelete] = useState(null);

  useEffect(() => {
    fetchLogos();
  }, []);

  const fetchLogos = async () => {
    setLoading(true);
    try {
      const res = await api.get("/logosGetAll");
      setLogos(res.data?.data || []);
    } catch {
      setErrorMsg("Error loading logos.");
    } finally {
      setLoading(false);
      clearMessages();
    }
  };

  const clearMessages = (delay = 3000) => {
    setTimeout(() => {
      setSuccessMsg("");
      setErrorMsg("");
    }, delay);
  };

  const openModal = (edit = false, logo = initialForm) => {
    setForm({ id: logo._id || null, logo: logo.logo || "" });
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
      setErrorMsg("Please select a logo image.");
      clearMessages();
      return;
    }

    try {
      setUploading(true);
      let logoUrl = form.logo;

      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);

        const res = await api.post("/uploadImage", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        logoUrl = res.data.logo || res.data.image;
      }

      // Compose the JSON body exactly as you want
      const payload = { logo: logoUrl };

      if (isEditMode) {
        await api.put("/logosUpdate", { id: form.id, ...payload });
        setSuccessMsg("Logo updated successfully.");
      } else {
        await api.post("/logosCreate", payload);
        setSuccessMsg("Logo created successfully.");
      }

      fetchLogos();
      closeModal();
    } catch {
      setErrorMsg("Failed to submit logo.");
    } finally {
      setUploading(false);
      clearMessages();
    }
  };

  const confirmDelete = (logo) => {
    setLogoToDelete(logo);
  };

  const handleDelete = async () => {
    if (!logoToDelete?._id) return;

    try {
      await api.delete("/logosDelete", { data: { id: logoToDelete._id } });
      setSuccessMsg("Logo deleted.");
      fetchLogos();
    } catch {
      setErrorMsg("Failed to delete logo.");
    } finally {
      setLogoToDelete(null);
      clearMessages();
    }
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-cyan-600">Logos</h1>
        <button
          onClick={() => openModal(false)}
          className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700"
        >
          + Add Logo
        </button>
      </div>

      {successMsg && (
        <div className="bg-green-100 text-green-700 p-4 mb-4 rounded border-l-4 border-green-500">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-100 text-red-700 p-4 mb-4 rounded border-l-4 border-red-500">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <p className="text-center text-gray-500">Loading logos...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left bg-white border rounded shadow text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 border-b">Logo</th>
                <th className="px-4 py-2 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {logos.length > 0 ? (
                logos.map((logo) => (
                  <tr key={logo._id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border-b">
                      <img
                        src={logo.logo}
                        alt="Logo"
                        className="h-16 w-auto object-contain"
                      />
                    </td>
                    <td className="px-4 py-2 border-b">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(true, logo)}
                          className="bg-yellow-400 text-white px-3 py-1 rounded hover:bg-yellow-500"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => confirmDelete(logo)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={2} className="text-center p-4 text-gray-500">
                    No logos found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white w-full max-w-sm p-6 rounded-lg relative shadow-lg">
            <button
              onClick={closeModal}
              className="absolute top-3 right-4 text-gray-500 hover:text-red-600 text-xl"
            >
              &times;
            </button>
            <h2 className="text-xl font-bold text-cyan-600 mb-4">
              {isEditMode ? "Edit Logo" : "Add Logo"}
            </h2>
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
                  className="h-24 object-contain border rounded"
                />
              )}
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
          </div>
        </div>
      )}

      {logoToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white max-w-md w-full p-6 rounded shadow-lg text-center">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Delete Logo
            </h3>
            <p className="mb-6 text-gray-600">
              Are you sure you want to delete this logo?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setLogoToDelete(null)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LogoUpload;
