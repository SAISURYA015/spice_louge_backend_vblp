import React, { useEffect, useState } from "react";
import api from "./baseUrl";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { FaTimes } from "react-icons/fa";
import { Pagination } from "antd";
const quarters = ["Q1", "Q2", "Q3", "Q4"];

function FinancialReport() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 4;
  const [form, setForm] = useState({
    finanCialTitle: "",
    years: [{ year: "", pdfMap: { Q1: [], Q2: [], Q3: [], Q4: [] } }],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/getAllFinancialReports");
      setData(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };
  
  const uploadQuarter = async (e, yearIdx, quarter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("pdf", file);
    try {
      const res = await api.post("/upload-pdf", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = res.data.fileUrl;
      setForm((prev) => {
        const yrs = [...prev.years];
        yrs[yearIdx].pdfMap[quarter].push({ pdfName: file.name, pdf: url });
        return { ...prev, years: yrs };
      });
    } catch {}
  };

  const handleChange = (e, yearIdx) => {
    const yrs = [...form.years];
    yrs[yearIdx][e.target.name] = e.target.value;
    setForm({ ...form, years: yrs });
  };

  const addYear = () =>
    setForm((prev) => ({
      ...prev,
      years: [
        ...prev.years,
        { year: "", pdfMap: { Q1: [], Q2: [], Q3: [], Q4: [] } },
      ],
    }));

  const removeYear = (idx) => {
    const yrs = [...form.years];
    yrs.splice(idx, 1);
    setForm({ ...form, years: yrs });
  };

  const resetForm = () =>
    setForm({
      finanCialTitle: "",
      years: [{ year: "", pdfMap: { Q1: [], Q2: [], Q3: [], Q4: [] } }],
    });
      
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.finanCialTitle.trim()) return setFormError("Title is required.");
    const invalid = form.years.some(
      (y) => !y.year || quarters.every((q) => !y.pdfMap[q].length)
    );
    if (invalid)
      return setFormError("Each year must have a year and at least one PDF.");

    const payload = {
      finanCialTitle: form.finanCialTitle,
      years: form.years.map((y) => ({
        year: y.year,
        pdfs: quarters.flatMap((q) =>
          y.pdfMap[q].map((p) => ({
            quarter: q,
            pdfName: p.pdfName,
            pdf: p.pdf,
          }))
        ),
      })),
    };

    try {
      setSaving(true);
      if (formMode === "create")
        await api.post("/createFinancialReport", payload);
      else await api.put("/updateFinancialReport", { ...payload, id: editId });
      setShowModal(false);
      resetForm();
      fetchData();
    } catch {
      setFormError("Upload failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (report) => {
    setForm({
      finanCialTitle: report.finanCialTitle,
      years: report.years.map((y) => {
        const pdfMap = { Q1: [], Q2: [], Q3: [], Q4: [] };
        (y.pdfs || []).forEach((p, i) => {
          const q = quarters[i % 4];
          pdfMap[q].push({ pdfName: p.pdfName, pdf: p.pdf });
        });
        return { year: y.year, pdfMap };
      }),
    });
    setFormMode("edit");
    setEditId(report._id);
    setShowModal(true);
  };

  const handleDelete = (report) => {
    setFormMode("delete");
    setEditId(report._id);
    setShowModal(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete("/deleteFinancialReport", { data: { id: editId } });
      fetchData();
      setShowModal(false);
    } catch {
      alert("Delete failed.");
    }
  };

  const paginatedData = data.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="p-6 mx-auto max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Financial Reports</h1>
        <button
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded cursor-pointer"
          onClick={() => {
            resetForm();
            setFormMode("create");
            setShowModal(true);
          }}
        >
          Add Report
        </button>
      </div>

      {loading ? (
        <p className="text-center">Loading...</p>
      ) : (
        <div className="overflow-x-auto border border-gray-200 rounded shadow">
          <table className="min-w-full bg-white">
           <thead className="sticky top-0 bg-cyan-100 z-10 text-gray-700">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Year</th>
                {quarters.map((q) => (
                  <th key={q} className="p-3">
                    {q}
                  </th>
                ))}
                <th className="p-3">Created</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((report) =>
                report.years.map((y, idx) => (
                  <tr
                    key={`${report._id}-${y.year}`}
                    className="hover:bg-gray-50 align-top"
                  >
                    {idx === 0 && (
                      <td
                        rowSpan={report.years.length}
                        className="p-3 border font-semibold"
                      >
                        {report.finanCialTitle}
                      </td>
                    )}
                    <td className="p-3 border">{y.year}</td>
                    {quarters.map((q) => (
                      <td key={q} className="p-3 border">
                        <div className="flex space-x-2 overflow-x-auto">
                          {(y.pdfs || [])
                            .filter((p, i) => quarters[i % 4] === q)
                            .map((p, i) => (
                              <a
                                key={i}
                                href={p.pdf}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 underline text-sm"
                              >
                                {p.pdfName}
                              </a>
                            ))}
                        </div>
                      </td>
                    ))}
                    {idx === 0 && (
                      <>
                        <td
                          rowSpan={report.years.length}
                          className="p-3 border"
                        >
                          {new Date(report.createdAt).toLocaleDateString()}
                        </td>
                        <td
                          rowSpan={report.years.length}
                          className="p-3 border space-x-3"
                        >
                          <button
                            onClick={() => handleEdit(report)}
                            className="text-blue-600 hover:text-blue-800 cursor-pointer"
                          >
                            <EditOutlined />
                          </button>
                          <button
                            onClick={() => handleDelete(report)}
                            className="text-red-600 hover:text-red-800 cursor-pointer"
                          >
                            <DeleteOutlined />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-end mt-6">
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={data.length}
          onChange={(page) => setCurrentPage(page)}
          showSizeChanger={false}
        />
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full p-6 relative space-y-6 overflow-y-auto max-h-[90vh]">
            <button
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 text-lg cursor-pointer"
              onClick={() => setShowModal(false)}
            >
              <FaTimes />
            </button>

            {formMode === "delete" ? (
              <>
                <h2 className="text-2xl font-bold text-gray-800">
                  Delete Financial Report
                </h2>
                <p>Are you sure you want to delete this report?</p>
                <div className="flex justify-end space-x-4 mt-4 gap-3">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-300 rounded gap-3 cursor-pointer hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded cursor-pointer hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-800">
                  {formMode === "edit"
                    ? "Edit Financial Report"
                    : "New Financial Report"}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="font-semibold text-gray-800">
                      Report Title
                    </label>
                    <input
                      type="text"
                      name="finanCialTitle"
                      placeholder="Enter title"
                      value={form.finanCialTitle}
                      onChange={(e) =>
                        setForm({ ...form, finanCialTitle: e.target.value })
                      }
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      required
                    />
                  </div>
                  {form.years.map((y, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-300 rounded-lg p-4 bg-gray-50 space-y-4 relative"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-lg text-gray-800">
                          Year {idx + 1}
                        </h3>
                        {form.years.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeYear(idx)}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <FaTimes />
                          </button>
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Year
                        </label>
                        <input
                          type="text"
                          name="year"
                          placeholder="e.g. 2023"
                          value={y.year}
                          onChange={(e) => handleChange(e, idx)}
                          className="w-full mt-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {quarters.map((q) => (
                          <div key={q}>
                            <label className="text-sm font-medium text-gray-700">
                              {q} PDF
                            </label>
                            <input
                              type="file"
                              accept="application/pdf"
                              onChange={(e) => uploadQuarter(e, idx, q)}
                              className="mt-1 block w-full text-sm border border-gray-300 rounded px-2 py-1 cursor-pointer"
                            />
                            <ul className="mt-1 space-y-1 max-h-20 overflow-auto text-sm text-green-700">
                              {y.pdfMap[q].map((p, i) => (
                                <li key={i} className="truncate">
                                  {p.pdfName}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addYear}
                    className="text-sm text-blue-600 hover:underline cursor-pointer"
                  >
                    + Add Another Year
                  </button>
                  {formError && (
                    <div className="text-red-600 font-semibold bg-red-50 border border-red-200 p-2 rounded">
                      {formError}
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-cyan-600 hover:bg-cyan-700 text-white font-medium px-5 py-2 rounded transition cursor-pointer"
                    >
                      {saving
                        ? "Saving..."
                        : formMode === "edit"
                        ? "Update Report"
                        : "Create Report"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FinancialReport;
