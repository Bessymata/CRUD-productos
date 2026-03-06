const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

app.use(express.static("../frontend"));

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/../frontend/index.html");
});

// list
app.get("/api/products", async (req, res) => {
    const item = await prisma.product.findMany({
        orderBy: { id: "desc" }
    });
    res.json(item);
});

// get one
app.get("/api/products/:id", async (req, res) => {
    const id = Number(req.params.id);

    const item = await prisma.product.findUnique({
        where: { id }
    });

    if (!item) {
        return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json(item);
});

// create
app.post("/api/products", async (req, res) => {

    const { name, description, price, category } = req.body;

    if (!name || price === undefined) {
        return res.status(400).json({
            message: "Name and price are required"
        });
    }

    const created = await prisma.product.create({
        data: {
            name: String(name).trim(),
            description: description ? String(description).trim() : null,
            price: Number(price),
            category: category ? String(category).trim() : ""
        }
    });

    res.status(201).json(created);

});

// UPDATE
app.put("/api/products/:id", async (req, res) => {

    const id = Number(req.params.id);
    const { name, description, price, category } = req.body;

    const update = await prisma.product.update({
        where: { id },
        data: {
            name: name === undefined ? undefined : String(name).trim(),
            description:
                description === undefined
                    ? undefined
                    : description
                    ? String(description).trim()
                    : null,
            price: price === undefined ? undefined : Number(price),
            category: category === undefined ? undefined : String(category).trim()
        }
    });

    res.json(update);

});

// Delete
app.delete("/api/products/:id", async (req, res) => {

    const id = Number(req.params.id);

    try {

        await prisma.product.delete({
            where: { id }
        });

        res.status(204).send();

    } catch (error) {

        res.status(404).json({
            message: "Producto no encontrado"
        });

    }

});

app.listen(4000, () => {
    console.log("API on http://localhost:4000");
});