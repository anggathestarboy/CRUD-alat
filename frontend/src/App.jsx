import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [alat, setAlat] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [isLoginPage, setIsLoginPage] = useState(true);

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [form, setForm] = useState({
    alat_nama: "",
    alat_deskripsi: "",
    alat_hargaperhari: "",
    alat_stock: "",
    alat_gambar: null,
  });

  const [editId, setEditId] = useState(null);

  // === Ambil data alat ===
  const ambilData = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/api/alat", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlat(response.data.data);
    } catch (error) {
      console.error(error);
      alert("Gagal memuat data alat");
    }
  };

  // === Register ===
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/register", {
        name: authForm.name,
        email: authForm.email,
        password: authForm.password,
      });
      alert("Registrasi berhasil, silakan login!");
      setIsLoginPage(true);
      setAuthForm({ name: "", email: "", password: "" });
    } catch (err) {
      alert("Gagal registrasi!");
      console.error(err);
    }
  };

  // === Login ===
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login", {
        email: authForm.email,
        password: authForm.password,
      });
      const token = res.data.token;
      localStorage.setItem("token", token);
      setToken(token);
      setUser(res.data.user);
      alert("Login berhasil!");
    } catch (err) {
      alert("Email atau password salah!");
      console.error(err);
    }
  };

  // === Logout ===
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setAlat([]);
  };

  // === Input form alat ===
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setForm({ ...form, alat_gambar: e.target.files[0] });
  };

  // === Simpan / update alat ===
  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("alat_nama", form.alat_nama);
    formData.append("alat_deskripsi", form.alat_deskripsi);
    formData.append("alat_hargaperhari", form.alat_hargaperhari);
    formData.append("alat_stock", form.alat_stock);
    if (form.alat_gambar) formData.append("alat_gambar", form.alat_gambar);

    try {
      if (editId) {
        await axios.post(
          `http://127.0.0.1:8000/api/alat/update/${editId}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        alert("Data berhasil diperbarui!");
      } else {
        await axios.post("http://127.0.0.1:8000/api/alat/store", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        alert("Data berhasil ditambahkan!");
      }

      setForm({
        alat_nama: "",
        alat_deskripsi: "",
        alat_hargaperhari: "",
        alat_stock: "",
        alat_gambar: null,
      });
      setEditId(null);
      ambilData();
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan data!");
    }
  };

  // === Edit ===
  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({
      alat_nama: item.alat_nama,
      alat_deskripsi: item.alat_deskripsi,
      alat_hargaperhari: item.alat_hargaperhari,
      alat_stock: item.alat_stock,
      alat_gambar: null,
    });
  };

  // === Delete ===
  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin menghapus data ini?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/alat/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Data berhasil dihapus!");
      ambilData();
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus data!");
    }
  };

  useEffect(() => {
    if (token) ambilData();
  }, [token]);

  // === Jika belum login ===
  if (!token) {
    return (
      <div className="auth-container">
        <h2>{isLoginPage ? "Login" : "Register"}</h2>
        <form onSubmit={isLoginPage ? handleLogin : handleRegister}>
          {!isLoginPage && (
            <input
              type="text"
              name="name"
              placeholder="Nama"
              value={authForm.name}
              onChange={(e) =>
                setAuthForm({ ...authForm, name: e.target.value })
              }
              required
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={authForm.email}
            onChange={(e) =>
              setAuthForm({ ...authForm, email: e.target.value })
            }
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={authForm.password}
            onChange={(e) =>
              setAuthForm({ ...authForm, password: e.target.value })
            }
            required
          />
          <button type="submit">
            {isLoginPage ? "Login" : "Register"}
          </button>
        </form>

        <p>
          {isLoginPage ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
          <button onClick={() => setIsLoginPage(!isLoginPage)}>
            {isLoginPage ? "Daftar di sini" : "Login di sini"}
          </button>
        </p>
      </div>
    );
  }

  // === Jika sudah login ===
  return (
    <div className="container">
      <h1>Manajemen Alat</h1>
      <button onClick={handleLogout}>Logout</button>

      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <input
          type="text"
          name="alat_nama"
          placeholder="Nama Alat"
          value={form.alat_nama}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="alat_deskripsi"
          placeholder="Deskripsi"
          value={form.alat_deskripsi}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="alat_hargaperhari"
          placeholder="Harga per Hari"
          value={form.alat_hargaperhari}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="alat_stock"
          placeholder="Stok"
          value={form.alat_stock}
          onChange={handleChange}
          required
        />
        <input type="file" name="alat_gambar" onChange={handleFileChange} />

        <button type="submit">{editId ? "Update" : "Tambah"} Alat</button>
      </form>

      <hr />

      <h2>Daftar Alat</h2>
      <table border={1}>
        <thead>
          <tr>
            <th>No</th>
            <th>Nama</th>
            <th>Deskripsi</th>
            <th>Harga</th>
            <th>Stok</th>
            <th>Gambar</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {alat.map((item, index) => (
            <tr key={item.id}>
              <td>{index + 1}</td>
              <td>{item.alat_nama}</td>
              <td>{item.alat_deskripsi}</td>
              <td>{item.alat_hargaperhari}</td>
              <td>{item.alat_stock}</td>
              <td>
                {item.alat_gambar && (
                  <img
                    src={`http://127.0.0.1:8000/storage/${item.alat_gambar}`}
                    alt={item.alat_nama}
                    width="100"
                  />
                )}
              </td>
              <td>
                <button onClick={() => handleEdit(item)}>Edit</button>
                <button onClick={() => handleDelete(item.id)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
