<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import api from "../api";

const emptyForm = () => ({ name: "", price: "", category_id: 1 });

const products = ref([]);
const categories = ref([]);
const form = ref(emptyForm());
const editingId = ref(null);
const loading = ref(true);
const error = ref("");
const router = useRouter();

const user = JSON.parse(localStorage.getItem("user") || "null");

async function loadProducts() {
  try {
    const res = await api.get("/products?limit=50");
    products.value = res.data.data;
  } catch {
    error.value = "Cannot load products. Is the backend running?";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadProducts();
  api
    .get("/categories")
    .then((res) => (categories.value = res.data))
    .catch(() => (error.value = "Cannot load categories"));
});

async function handleSubmit() {
  error.value = "";
  const payload = {
    name: form.value.name,
    price: Number(form.value.price),
    category_id: Number(form.value.category_id),
  };
  try {
    if (editingId.value) {
      await api.put(`/products/${editingId.value}`, payload);
    } else {
      await api.post("/products", payload);
    }
    cancelEdit();
    loadProducts();
  } catch (err) {
    error.value = err.response?.data?.message || "Something went wrong";
  }
}

function startEdit(p) {
  editingId.value = p.id;
  form.value = { name: p.name, price: p.price, category_id: p.category_id || 1 };
}

function cancelEdit() {
  editingId.value = null;
  form.value = emptyForm();
}

async function handleDelete(id) {
  if (!confirm("Delete this product?")) return;
  try {
    await api.delete(`/products/${id}`);
    loadProducts();
  } catch (err) {
    error.value = err.response?.data?.message || "Delete failed";
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.push("/login");
}
</script>

<template>
  <div class="container">
    <header>
      <h1>Products</h1>
      <div>
        <span>{{ user?.name }} ({{ user?.role }})</span>
        <button @click="logout">Logout</button>
      </div>
    </header>

    <form class="row" @submit.prevent="handleSubmit">
      <input v-model="form.name" placeholder="Name" required />
      <input
        v-model="form.price"
        type="number"
        step="0.01"
        min="0"
        placeholder="Price"
        required
      />
      <select v-model="form.category_id">
        <option v-for="category in categories" :key="category.id" :value="category.id">
          {{ category.name }}
        </option>
      </select>
      <button>{{ editingId ? "Update" : "Add" }}</button>
      <button v-if="editingId" type="button" @click="cancelEdit">Cancel</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading">Loading...</p>

    <table>
      <thead>
        <tr><th>ID</th><th>Name</th><th>Price</th><th>Category</th><th>Actions</th></tr>
      </thead>
      <tbody>
        <tr v-for="p in products" :key="p.id">
          <td>{{ p.id }}</td>
          <td>{{ p.name }}</td>
          <td>${{ p.price }}</td>
          <td>{{ p.category }}</td>
          <td>
            <button @click="startEdit(p)">Edit</button>
            <button v-if="user?.role === 'admin'" @click="handleDelete(p.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
