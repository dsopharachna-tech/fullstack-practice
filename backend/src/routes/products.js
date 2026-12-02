import { Router } from "express";
import pool from "../db.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { rows } = await pool.query(
      `SELECT p.*, c.name AS category
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.id
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    res.json({ page, limit, data: rows });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { rows } = await pool.query("SELECT * FROM products WHERE id = $1", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Product not found" });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, price, category_id } = req.body;
    if (!name || typeof price !== "number" || price < 0) {
      return res.status(400).json({ message: "name is required and price must be a number >= 0" });
    }
    const { rows } = await pool.query(
      "INSERT INTO products (name, price, category_id) VALUES ($1, $2, $3) RETURNING *",
      [name, price, category_id || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { name, price, category_id } = req.body;
    if (!name || typeof price !== "number" || price < 0) {
      return res.status(400).json({ message: "name is required and price must be a number >= 0" });
    }
    const { rows } = await pool.query(
      "UPDATE products SET name=$1, price=$2, category_id=$3 WHERE id=$4 RETURNING *",
      [name, price, category_id || null, req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Product not found" });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM products WHERE id = $1", [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ message: "Product not found" });
    res.status(204).send();
  } catch (err) { next(err); }
});

export default router;