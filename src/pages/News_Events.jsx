import { useEffect, useState } from "react";
import api from "./baseUrl";
import { Button } from "antd";

function News_Events() {
  const [meetings, setMeetings] = useState([]);
  const [addMeeting, setAddMeeting] = useState(false);
  const [editMeeting, setEditMeeting] = useState(false);
  const [createForm, setCreateForm] = useState({
    heading: '',
    pdfFile: null
    
  })

  useEffect(() => {
    const getAllMeetings = async () => {
      try {
        const res = await api.get("/GetAllNewsAndArticles");
        console.log(res.data.data, "meetings");
        setMeetings(res.data.data);
      } catch (error) {
        console.log("failed to fetch meetings", error);
      }
    };
    getAllMeetings();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const {} = createForm;
  }

  return (
    <div className="p-10">
      {/* meetings title */}
      <div className="flex justify-between">
        <h2 className="text-2xl">Meetings</h2>
        <div>
          <Button onClick={() => setAddMeeting(true)}>Add Meetings</Button>
        </div>
      </div>

      {/* meetings table */}
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 rounded-lg">
          <thead className="bg-gray-300">
            <tr>
              <th className="border px-4 py-2">#</th>
              <th className="border px-4 py-2">Heading</th>
              <th className="border px-4 py-2">PDF</th>
              <th className="border px-4 py-2">Created At</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {meetings.length > 0 ? (
              meetings.map((meeting, index) => {
                const pdf = meeting.title?.[0];
                return (
                  <tr key={meeting._id}>
                    <td className="border px-4 py-2 text-center">
                      {index + 1}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {meeting.heading}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {pdf ? (
                        <a
                          href={pdf.pdf}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          {pdf.pdf.Name}
                        </a>
                      ) : (
                        "No pdf"
                      )}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      {new Date(meeting.createdAt).toLocaleDateString()}
                    </td>
                    <td className="border px-4 py-2 text-center">
                      <div className="flex justify-center gap-5">
                        <Button onClick={() => setEditMeeting(true)}>
                          Edit
                        </Button>
                        <Button>Delete</Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td>No meetings found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* add meeting */}
      {addMeeting && (
        <div className="">
          <div className="fixed inset-0 flex justify-center items-center">
            <div className="border-2 border-gray-400 bg-gray-200 rounded-xl w-fit h-fit p-10">
              <h2 className="text-black text-2xl font-bold">Add Meeting</h2>
              <form onSubmit={handleCreateSubmit}>
                <div>
                  <input type="text" placeholder="title" className="bg-white p-2 w-full" />
                </div>
                <div className="my-2">
                  <input type="file" className="bg-white p-2" />
                </div>
                
                <div className="py-5 flex flex-col justify-end">
                  <Button onClick={() => setAddMeeting(false)} className="bg-blue-500">Create</Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* edit meeting */}
      {/* {editMeeting && (
        <div className="">
          <div className="fixed inset-0 flex justify-center items-center">
            <div className="border-2 border-gray-400 bg-gray-200 rounded-xl w-fit h-fit p-10">
              <h2 className="text-black text-2xl font-bold">Edit Meeting</h2>
              <form>
                <input type="file" className="bg-white p-2" />
                <div className="py-5 flex justify-end gap-7">
                  <Button onClick={() => setEditMeeting(false)}>Cancel</Button>
                  <Button>Upload</Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )} */}
    </div>
  );
}

export default News_Events;
