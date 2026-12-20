require("dotenv").config();

const express = require("express");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 3000;

// JSON middleware
app.use(express.json());

// CORS CONFIGURATION
// Allow Marketplace A GitHub Pages to access the backend

app.use("/api", (req, res, next) => {
    res.setHeader(
        "Access-Control-Allow-Origin",
        "https://edward-73198.github.io"
    );

    res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS"
    );

    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type"
    );

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

// SUPABASE CONFIGURATION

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

// SECURITY: DISABLE PUBLIC WRITES UNTIL AUTHENTICATION IS ADDED

function protectWriteRequests(req, res, next) {
    if (process.env.NODE_ENV === "production") {
        return res.status(403).json({
            error: "Product modifications require authentication"
        });
    }

    next();
}

// SERVE FRONTEND

app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

// HEALTH CHECK

app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        application: "Marketplace A",
        version: "1.0"
    });
});

// GET ALL PRODUCTS

app.get("/api/products", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("products")
            .select("id, name, description, price")
            .order("id");

        if (error) {
            throw error;
        }

        res.status(200).json(data);

    } catch (error) {
        console.error("Get products error:", error.message);

        res.status(500).json({
            error: "Failed to load products"
        });
    }
});

// GET PRODUCT BY ID

app.get("/api/products/:id", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("products")
            .select("id, name, description, price")
            .eq("id", req.params.id)
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (!data) {
            return res.status(404).json({
                error: "Product not found"
            });
        }

        res.status(200).json(data);

    } catch (error) {
        console.error("Get product error:", error.message);

        res.status(500).json({
            error: "Failed to load product"
        });
    }
});

// VALIDATE PRODUCT DATA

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

// CREATE PRODUCT

app.post(
    "/api/products",
    protectWriteRequests,
    async (req, res) => {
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
                .select("id, name, description, price")
                .single();

            if (error) {
                throw error;
            }

            res.status(201).json(data);

        } catch (error) {
            console.error("Create product error:", error.message);

            res.status(500).json({
                error: "Failed to add product"
            });
        }
    }
);

// UPDATE PRODUCT

app.put(
    "/api/products/:id",
    protectWriteRequests,
    async (req, res) => {
        try {
            const product = validateProduct(req.body);

            if (!product) {
                return res.status(400).json({
                    error: "Invalid product data"
                });
            }

            const { data, error } = await supabase
                .from("products")
                .update(product)
                .eq("id", req.params.id)
                .select("id, name, description, price")
                .maybeSingle();

            if (error) {
                throw error;
            }

            if (!data) {
                return res.status(404).json({
                    error: "Product not found"
                });
            }

            res.status(200).json(data);

        } catch (error) {
            console.error("Update product error:", error.message);

            res.status(500).json({
                error: "Failed to update product"
            });
        }
    }
);

// DELETE PRODUCT

app.delete(
    "/api/products/:id",
    protectWriteRequests,
    async (req, res) => {
        try {
            const { data, error } = await supabase
                .from("products")
                .delete()
                .eq("id", req.params.id)
                .select("id")
                .maybeSingle();

            if (error) {
                throw error;
            }

            if (!data) {
                return res.status(404).json({
                    error: "Product not found"
                });
            }

            res.status(204).send();

        } catch (error) {
            console.error("Delete product error:", error.message);

            res.status(500).json({
                error: "Failed to delete product"
            });
        }
    }
);

// GET EXTERNAL SUPPLIER PRODUCTS

app.get("/api/external-products", async (req, res) => {
    const partnerUrl = process.env.PARTNER_API_URL;

    if (!partnerUrl) {
        return res.status(503).json({
            error: "Partner API not configured yet"
        });
    }

    try {
        const response = await fetch(partnerUrl, {
            signal: AbortSignal.timeout(5000)
        });

        if (!response.ok) {
            throw new Error(
                "Partner API returned status " + response.status
            );
        }

        const products = await response.json();

        if (!Array.isArray(products)) {
            throw new Error("Invalid partner response");
        }

        res.status(200).json(products);

    } catch (error) {
        console.error("External API error:", error.message);

        res.status(503).json({
            error: "External supplier temporarily unavailable"
        });
    }
});

// START SERVER

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Marketplace A running on port ${PORT}`);
});
