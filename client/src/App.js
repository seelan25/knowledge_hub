
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AddDoc from "./pages/AddDoc";
import SearchPage from "./pages/SearchPage";
import EditDocWrapper from "./pages/EditDoc";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css'; 

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add" element={<AddDoc />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/edit/:id" element={<EditDocWrapper />} />
        <Route path="/edit/:id" element={<AddDoc />}/>
      </Routes>
    </Router>
  );
}

export default App;
