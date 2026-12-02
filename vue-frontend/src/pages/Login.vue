<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../api";

const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);
const router = useRouter();

async function handleSubmit() {
  error.value = "";
  loading.value = true;
  try {
    const res = await api.post("/auth/login", {
      email: email.value,
      password: password.value,
    });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    router.push("/");
  } catch (err) {
    error.value = err.response?.data?.message || "Cannot reach the server";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="card">
    <h1>Login</h1>
    <form @submit.prevent="handleSubmit">
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Password" required />
      <p v-if="error" class="error">{{ error }}</p>
      <button :disabled="loading">{{ loading ? "Logging in..." : "Login" }}</button>
    </form>
  </div>
</template>
