import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Record from "./pages/Record";
import "./App.css"
import VideoUpload from "./pages/VideoUpload";
export default function App() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/login"
          element={
            user ? <Navigate to="/record" /> : <Login setUser={setUser} />
          }
        />
        <Route
          path="/"
          element={
            user ? <Navigate to="/record" /> : <Login setUser={setUser} />
          }
        />

        <Route
          path="/signup"
          element={
            user ? <Navigate to="/record" /> : <Signup setUser={setUser} />
          }
        />

        <Route
          path="/record"
          element={
            user ? <Record user={user} setUser={setUser} /> : <Navigate to="/login" />
          }
        />

        <Route path="/upload" element={<VideoUpload />} />


      </Routes>
    </BrowserRouter>
  );
}
