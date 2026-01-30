// src/pages/VideoUpload.jsx
import { useState } from "react";
import axios from "axios";

const VideoUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("video", selectedFile);

    try {
      setLoading(true);
      const { data } = await axios.post(
        "http://localhost:5000/api/video/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      console.log("Analysis Result:", data);
    } catch (error) {
      console.error("Upload Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
          Upload Video for Analysis
        </h2>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
            id="videoUpload"
          />

          <label
            htmlFor="videoUpload"
            className="cursor-pointer text-blue-600 font-medium hover:underline"
          >
            Click to select a video
          </label>

          {selectedFile && (
            <p className="mt-3 text-sm text-gray-600">
              Selected: <span className="font-medium">{selectedFile.name}</span>
            </p>
          )}
        </div>

        <button
          onClick={handleUpload}
          disabled={!selectedFile || loading}
          className={`w-full mt-6 py-2 rounded-lg text-white font-semibold transition ${
            loading || !selectedFile
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Uploading..." : "Upload Video"}
        </button>
      </div>
    </div>
  );
};

export default VideoUpload;
