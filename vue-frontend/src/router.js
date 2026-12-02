import { createRouter, createWebHistory } from "vue-router";
import Login from "./pages/Login.vue";
import Products from "./pages/Products.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: Login },
    { path: "/", component: Products, meta: { requiresAuth: true } },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});

// Same job as ProtectedRoute.jsx in the React app:
// no token → go to /login
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !localStorage.getItem("token")) {
    return { path: "/login", replace: true };
  }
});

export default router;
