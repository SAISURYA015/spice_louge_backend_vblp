import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Spin } from "antd";
import api from "../pages/baseUrl"; // Adjust path if needed
import SpiceLoungeLogo from "../assets/SpiceLogo.png";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin") === "true";
    if (token && isAdmin) {
      navigate("/dashboard", { replace: true });
    } else {
      setCheckingAuth(false);
    }
  }, [navigate]);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!isValidEmail(email)) {
      setError("Enter a valid email.");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      const response = await api.post("adminLogin", {
        email: email.trim(),
        password: password.trim(),
      });

      if (response.data?.responseCode === 200) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("isAdmin", "true");
        navigate("/dashboard", { replace: true });
      } else {
        setError("Invalid credentials.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row overflow-hidden bg-gradient-to-tr from-blue-100 via-purple-100 to-pink-100">
      <div className="md:w-1/2 flex items-center justify-center p-4">
        <img
          src={SpiceLoungeLogo}
          alt="Logo"
          className="w-56 md:w-64 lg:w-72 rounded-xl shadow-lg hover:scale-105 transform transition duration-500"
        />
      </div>

      <div className="md:w-1/3 sm:w-2/3 w-full flex items-center justify-center p-4">
        <div className="w-full bg-white rounded-lg shadow-lg p-6 sm:p-8">
          <Spin spinning={loading}>
            <h1 className="text-2xl font-bold text-center text-blue-700 mb-6 cursor-pointer">Admin Login</h1>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="relative">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>

              {error && (
                <div className="text-red-600 text-xs text-center animate-pulse">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2 text-white rounded-md font-medium transition duration-200 ${
                  loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 cursor-pointer hover:bg-blue-700"
                }`}
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>
          </Spin>
        </div>
      </div>
    </div>
  );
};

export default Login;
