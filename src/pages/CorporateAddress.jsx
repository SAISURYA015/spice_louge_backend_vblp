import React, { useEffect, useState } from "react";
import api from "./baseUrl"; // Axios instance
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

function CorporateAddress() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const [selectedItem, setSelectedItem] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // For editing
  const [editTitle, setEditTitle] = useState("");
  const [editAddress, setEditAddress] = useState("");

  // For creating
  const [newTitle, setNewTitle] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const getCorporateAddress = async () => {
    setLoading(true);
    try {
      const res = await api.get("/getAllCorporateInfos");
      setData(res.data.data);
    } catch (err) {
      console.error("Fetch error:", err);
      setErrorMessage("Failed to fetch corporate address.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCorporateAddress();
  }, []);

  const handleEdit = (item) => {
    setSelectedItem(item);
    setEditTitle(item.title);
    setEditAddress(item.address);
    setShowEditModal(true);
  };

  const saveEditedAddress = async () => {
    if (!selectedItem) return;

    try {
      await api.put("/updateCorporateInfo", {
        id: selectedItem._id,
        title: editTitle,
        address: editAddress,
      });
      getCorporateAddress();
    } catch (err) {
      console.error("Update error:", err);
    } finally {
      setShowEditModal(false);
    }
  };

  const handleDeleteConfirm = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const deleteCorporateAddress = async () => {
    try {
      await api.delete("/deleteCorporateInfo", { data: { id: deleteId } });
      getCorporateAddress();
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setShowDeleteModal(false);
      setDeleteId(null);
    }
  };

  const createNewAddress = async () => {
    try {
      await api.post("/api/createCorporateInfo", {
        title: newTitle,
        address: newAddress,
      });

      getCorporateAddress();
    } catch (err) {
      console.error("Create error:", err);
      setErrorMessage("Failed to create new address. Please check the input.");
    } finally {
      setNewTitle("");
      setNewAddress("");
      setShowCreateModal(false);
    }
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-semibold">Corporate Info</h1>
        <button
          onClick={() => {
            setNewTitle("");
            setNewAddress("");
            setShowCreateModal(true);
          }}
          className="bg-green-600 text-white px-5 py-2 cursor-pointer rounded-md hover:bg-green-700 transition"
        >
          Add Corporate Info
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {errorMessage && <p className="text-red-600">{errorMessage}</p>}

      <div className="overflow-x-auto rounded-lg shadow-md">
        <table className="min-w-full bg-white text-sm border">
          <thead className="bg-cyan-100 text-gray-700">
            <tr>
              <th className="p-3 border font-medium">Title</th>
              <th className="p-3 border font-medium">Address</th>
              <th className="p-3 border font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(data) &&
              data.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50 even:bg-gray-50">
                  <td className="p-3 border">{item.title}</td>
                  <td className="p-3 border whitespace-pre-wrap">
                    {item.address}
                  </td>
                  <td className="p-3 border">
                    <button
                      onClick={() => handleEdit(item)}
                      className="text-blue-600 hover:text-blue-800 px-2"
                    >
                      <EditOutlined className="cursor-pointer" />
                    </button>
                    <button
                      onClick={() => handleDeleteConfirm(item._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <DeleteOutlined className="cursor-pointer" />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">Add Corporate Info</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createNewAddress();
              }}
              className="grid grid-cols-1 gap-6"
            >
              <div>
                <label className="block mb-1 font-medium">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border p-3 rounded focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Address</label>
                <textarea
                  rows={5}
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full border p-3 rounded focus:ring-2 focus:ring-green-500 resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  type="button"
                  className="px-5 py-2 bg-gray-300 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">Edit Corporate Info</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveEditedAddress();
              }}
              className="grid grid-cols-1 gap-6"
            >
              <div>
                <label className="block mb-1 font-medium">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full border p-3 rounded focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block mb-1 font-medium">Address</label>
                <textarea
                  rows={5}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full border p-3 rounded focus:ring-2 focus:ring-blue-500 resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  type="button"
                  className="px-5 py-2 bg-gray-300 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Confirm Delete</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this corporate info?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={deleteCorporateAddress}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CorporateAddress;
