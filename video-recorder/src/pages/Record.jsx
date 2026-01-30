import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
export default function App({ user, setUser }) {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const playbackRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [supportedMime, setSupportedMime] = useState("");
  const [openMenu, setOpenMenu] = useState(false);

  function toggleMenu() {
    setOpenMenu(!openMenu);
  }
  function handleLogout() {
    localStorage.removeItem("user");
    setUser(null); 
    navigate("/login");
  }
  useEffect(() => {
    const mp4 = "video/mp4;codecs=h264";
    const webm = "video/webm;codecs=vp9,opus";
    const webm2 = "video/webm;codecs=vp8,opus";
    if (MediaRecorder && MediaRecorder.isTypeSupported) {
      if (MediaRecorder.isTypeSupported(mp4)) setSupportedMime(mp4);
      else if (MediaRecorder.isTypeSupported(webm)) setSupportedMime(webm);
      else if (MediaRecorder.isTypeSupported(webm2)) setSupportedMime(webm2);
      else setSupportedMime("");
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
      revokeRecordedUrl();
    };
  }, []);

  function revokeRecordedUrl() {
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
  }

  async function openCamera() {
    try {
      setStatusMessage("Requesting camera & microphone permissions...");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraOpen(true);
      setStatusMessage("Camera opened. You can preview and start recording.");
    } catch (err) {
      console.error("Error opening camera:", err);
      setStatusMessage(
        "Permission denied or no device found. Check camera/mic and reload."
      );
      setIsCameraOpen(false);
    }
  }

  function stopCameraStream() {
    const stream = mediaStreamRef.current;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  }

  function startRecording() {
    revokeRecordedUrl();
    setRecordedBlob(null);
    recordedChunksRef.current = [];

    const stream = mediaStreamRef.current;
    if (!stream) {
      setStatusMessage("Camera not open. Click 'Open Camera' first.");
      return;
    }

    let options = {};
    if (supportedMime) options.mimeType = supportedMime;

    try {
      const mr = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mr;

      mr.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mr.onstart = () => {
        setIsRecording(true);
        setStatusMessage("Recording...");
      };

      mr.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, {
          type: options.mimeType || "video/webm",
        });
        setRecordedBlob(blob);
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        setIsRecording(false);
        setStatusMessage("Recording stopped. Use Preview or Save.");
      };

      mr.start();
      setStatusMessage("Recording started...");
    } catch (err) {
      console.error("MediaRecorder start error:", err);
      setStatusMessage("Recording failed to start. See console for details.");
    }
  }

  function stopRecording() {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== "inactive") {
      mr.stop();
      setStatusMessage("Stopping recording...");
    } else {
      setStatusMessage("No active recording to stop.");
    }
  }

  function saveRecording() {
    if (!recordedBlob) {
      setStatusMessage("No recording available. Record first.");
      return;
    }

    let ext = "webm";
    if (recordedBlob.type.includes("mp4")) ext = "mp4";
    else if (recordedBlob.type.includes("webm")) ext = "webm";
    else if (recordedBlob.type.includes("ogg")) ext = "ogg";

    const filename = `recording_${new Date()
      .toISOString()
      .replace(/[:.]/g, "-")}.${ext}`;
    const a = document.createElement("a");
    const url = URL.createObjectURL(recordedBlob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMessage(`Saved as ${filename}`);
  }

  function previewRecorded() {
    if (playbackRef.current && recordedUrl) {
      playbackRef.current.src = recordedUrl;
      playbackRef.current.play().catch(() => {});
    }
  }

  return (
    <>
      <div className="absolute top-4 right-4">
        <div className="relative">
          {/* User Icon */}
          <div
            onClick={toggleMenu}
            className="w-10 h-10 rounded-full bg-slate-700 flex items-center 
                 justify-center cursor-pointer select-none"
          >
            <span className="text-white text-lg">👤</span>
          </div>

          {/* Dropdown */}
          {openMenu && (
            <div
              className="absolute right-0 mt-2 bg-slate-800 shadow-lg rounded-md 
                      p-2 w-32 z-50"
            >
              <button
                onClick={handleLogout}
                className="text-left px-3 py-2 text-red-400 hover:bg-slate-700 
                     rounded-md w-full"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-start justify-center p-6">
        <div className="max-w-4xl w-full bg-slate-800 rounded-2xl shadow-xl p-6 space-y-6">
          <h1 className="text-2xl font-semibold text-white">
            Desktop Video + Audio Recorder
          </h1>
          <p className="text-sm text-slate-300">
            Requests camera & microphone permission. Records combined
            audio+video using MediaRecorder. Saved file will usually be{" "}
            <strong>.webm</strong>.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="bg-slate-700 rounded-lg overflow-hidden h-72 flex items-center justify-center">
                {!isCameraOpen && (
                  <div className="text-center text-slate-300 px-4">
                    <p className="font-medium">Camera is closed</p>
                    <p className="text-xs mt-1">
                      Click "Open Camera" to allow access.
                    </p>
                  </div>
                )}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${
                    isCameraOpen ? "" : "hidden"
                  }`}
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={openCamera}
                  className="px-4 py-2 rounded-md bg-blue-600 text-white"
                  disabled={isCameraOpen}
                >
                  Open Camera
                </button>
                <button
                  onClick={stopCameraStream}
                  className="px-4 py-2 rounded-md bg-rose-600 text-white"
                  disabled={!isCameraOpen || isRecording}
                >
                  Close Camera
                </button>
                <button
                  onClick={startRecording}
                  className="px-4 py-2 rounded-md bg-green-600 text-white"
                  disabled={!isCameraOpen || isRecording}
                >
                  Start Recording
                </button>
                <button
                  onClick={stopRecording}
                  className="px-4 py-2 rounded-md bg-yellow-600 text-black"
                  disabled={!isRecording}
                >
                  Stop Recording
                </button>
                <button
                  onClick={saveRecording}
                  className="px-4 py-2 rounded-md border border-slate-500 text-slate-200"
                  disabled={!recordedBlob}
                >
                  Save Recording
                </button>
              </div>

              <div className="text-sm text-slate-300">{statusMessage}</div>
            </div>

            <div className="space-y-3">
              <div className="bg-slate-700 rounded-lg p-4 h-72 flex flex-col">
                <div className="flex-1 bg-black rounded overflow-hidden flex items-center justify-center">
                  {recordedUrl ? (
                    <video
                      ref={playbackRef}
                      src={recordedUrl}
                      controls
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-slate-400">
                      No recorded file yet. Record and Stop to create one.
                    </div>
                  )}
                </div>

                <div className="mt-3 flex gap-2 flex-wrap">
                  <button
                    onClick={previewRecorded}
                    className="px-3 py-2 rounded-md bg-indigo-600 text-white"
                    disabled={!recordedUrl}
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => {
                      if (!recordedBlob) return;
                      const audioUrl = URL.createObjectURL(recordedBlob);
                      const aud = new Audio(audioUrl);
                      aud.play();
                      setTimeout(() => URL.revokeObjectURL(audioUrl), 2000);
                    }}
                    className="px-3 py-2 rounded-md bg-slate-900 text-white"
                    disabled={!recordedBlob}
                  >
                    Play Audio Only
                  </button>
                  <button
                    onClick={() => {
                      setRecordedBlob(null);
                      revokeRecordedUrl();
                      setStatusMessage("Cleared recorded data.");
                    }}
                    className="px-3 py-2 rounded-md border border-slate-500 text-slate-200"
                    disabled={!recordedBlob && !recordedUrl}
                  >
                    Clear Recording
                  </button>

                  <div className="ml-auto text-xs text-slate-400 flex items-center gap-2">
                    <span className="font-medium">Format:</span>
                    <span>
                      {recordedBlob
                        ? recordedBlob.type || "webm"
                        : supportedMime || "default"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-400">
                Tips: allow both camera & mic when prompted. If the Save button
                downloads a <code>.webm</code> file, most desktop players can
                play it.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
