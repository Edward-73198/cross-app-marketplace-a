require("dotenv").config();

const express = require("express");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Supabase connection
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
    console.error("Missing Supabase configuration");
    process.exit(1);
}

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_SECRET_KEY,
    {
        auth: {
            persistSession: false,
            autoRefreshToken: false
        }
    }
);

// Serve frontend
app.use(express.static(
    path.join(__dirname, "../frontend")
));

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        application: "Marketplace A"
    });
});

// Get all products
app.get("/api/products", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("products")
            .select("id, name, description, price")
            .order("id");

        if (error) throw error;

        res.json(data);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Failed to load products"
        });
    }
});

// Get one product
app.get("/api/products/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("products")
            .select("id, name, description, price")
            .eq("id", req.params.id)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            return res.status(404).json({
                error: "Product not found"
            });
        }

        res.json(data);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Failed to load product"
        });
    }
});

// Validate product data
function validateProduct(body) {
    const name = body?.name;
    const description = body?.description ?? "";
    const price = Number(body?.price);

    if (
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 200 ||
        typeof description !== "string" ||
        description.length > 2000 ||
        body?.price == null ||
        body?.price === "" ||
        !Number.isFinite(price) ||
        price < 0 ||
        price > 99999999.99
    ) {
        return null;
    }

    return {
        name: name.trim(),
        description,
        price
    };
}

// Add product
app.post("/api/products", async (req, res) => {
    try {
        const product = validateProduct(req.body);

        if (!product) {
            return res.status(400).json({
                error: "Invalid product data"
            });
        }

        const { data, error } = await supabase
            .from("products")
            .insert(product)
            .select()
            .single();

        if (error) throw error;

        res.status(201).json(data);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Failed to add product"
        });
    }
});

// Update product
app.put("/api/products/:id", async (req, res) => {
    try {
 