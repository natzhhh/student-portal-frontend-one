import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";


export default function App() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [user, setUser] = useState(null); // Stores logged-in user object
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Auth form state
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    class_year: "4th Year",
    department: "Computer Science",
  });

  // Profile update form state
  const [editData, setEditData] = useState({
    username: "",
    class_year: "",
    department: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // CREATE: Sign Up
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const res = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
    } else {
      setMessage(data.message);
      setIsRegisterMode(false); // Switch to Login view after signup
      setFormData({ ...formData, password: "" });
    }
  };

  // READ: Log In (requires prior sign-up)
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: formData.username,
        password: formData.password,
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error); // Displays "Account not found. Please sign up first!"
    } else {
      setUser(data.user);
      setEditData({
        username: data.user.username,
        class_year: data.user.class_year,
        department: data.user.department,
      });
      setMessage(data.message);
    }
  };

  // UPDATE: Save modified username, class year, and department
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const res = await fetch(`${API_URL}/user/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editData),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
    } else {
      setUser(data.user);
      setMessage(data.message);
    }
  };

  // DELETE: Ask confirmation and delete from SQLite
  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${user.username}"? This cannot be undone.`
    );
    if (!confirmed) return;

    const res = await fetch(`${API_URL}/user/${user.id}`, {
      method: "DELETE",
    });
    const data = await res.json();

    if (res.ok) {
      setUser(null);
      setFormData({ username: "", password: "", class_year: "4th Year", department: "Computer Science" });
      setMessage(data.message);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setMessage("Logged out.");
    setError("");
  };

  return (
    <div style={{ maxWidth: "460px", margin: "40px auto", fontFamily: "sans-serif", padding: "20px", border: "1px solid #ddd", borderRadius: "8px" }}>
      <h2>Student Account Portal</h2>

      {error && <p style={{ color: "crimson", background: "#ffe6e6", padding: "8px" }}>{error}</p>}
      {message && <p style={{ color: "green", background: "#e6ffed", padding: "8px" }}>{message}</p>}

      {/* VIEW 1: LOGGED-IN DASHBOARD (READ, UPDATE, DELETE) */}
      {user ? (
        <div>
          <h3>Welcome, {user.username}!</h3>
          <p><strong>Class Year:</strong> {user.class_year}</p>
          <p><strong>Department:</strong> {user.department}</p>

          <hr />
          <h4>Update Your Profile</h4>
          <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <label>
              Username:
              <input
                type="text"
                value={editData.username}
                onChange={(e) => setEditData({ ...editData, username: e.target.value })}
                required
                style={{ width: "100%", padding: "6px" }}
              />
            </label>
            <label>
              Class Year:
              <select
                value={editData.class_year}
                onChange={(e) => setEditData({ ...editData, class_year: e.target.value })}
                style={{ width: "100%", padding: "6px" }}
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </label>
            <label>
              Department:
              <input
                type="text"
                value={editData.department}
                onChange={(e) => setEditData({ ...editData, department: e.target.value })}
                required
                style={{ width: "100%", padding: "6px" }}
              />
            </label>
            <button type="submit" style={{ padding: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer" }}>
              Save Changes
            </button>
          </form>

          <div style={{ marginTop: "20px", display: "flex", justifyContent: "space-between" }}>
            <button onClick={handleLogout} style={{ padding: "8px 12px", cursor: "pointer" }}>
              Log Out
            </button>
            <button onClick={handleDelete} style={{ padding: "8px 12px", background: "#dc2626", color: "#fff", border: "none", cursor: "pointer" }}>
              Delete Account
            </button>
          </div>
        </div>
      ) : (
        /* VIEW 2: LOGIN OR SIGN UP FORM (CREATE & AUTH CHECK) */
        <form onSubmit={isRegisterMode ? handleRegister : handleLogin} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <h3>{isRegisterMode ? "Create Student Account" : "Student Login"}</h3>

          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
            style={{ padding: "8px" }}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            style={{ padding: "8px" }}
          />

          {isRegisterMode && (
            <>
              <select name="class_year" value={formData.class_year} onChange={handleChange} style={{ padding: "8px" }}>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
              <input
                type="text"
                name="department"
                placeholder="Department (e.g. Computer Science)"
                value={formData.department}
                onChange={handleChange}
                required
                style={{ padding: "8px" }}
              />
            </>
          )}

          <button type="submit" style={{ padding: "10px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer" }}>
            {isRegisterMode ? "Sign Up" : "Log In"}
          </button>

          <button
            type="button"
            onClick={() => { setIsRegisterMode(!isRegisterMode); setError(""); setMessage(""); }}
            style={{ background: "none", border: "none", color: "#2563eb", textDecoration: "underline", cursor: "pointer" }}
          >
            {isRegisterMode ? "Already have an account? Log In" : "No account yet? Create one first"}
          </button>
        </form>
      )}
    </div>
  );
}
