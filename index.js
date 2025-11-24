const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
require("dotenv").config();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.31jib4o.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("nextSale server is working");
});
app.listen(port, () => {
  console.log(`App is listening on ${port}`);
});

async function run() {
  try {
    await client.connect();
    const nextSaleDB = client.db("nextSaleDB");
    const itemsCol = nextSaleDB.collection("items");
    const cartCol = nextSaleDB.collection("cart");

    //CREATE
    app.post("/items", async (req, res) => {
      const newItem = req.body;
      const result = await itemsCol.insertOne(newItem);
      res.send(result);
    });
    app.post("/cart", async (req, res) => {
      const newCart = req.body;
      const result = await cartCol.insertOne(newCart);
      res.send(result);
    });

    //READ
    app.get("/items", async (req, res) => {
      const cursor = itemsCol.find();
      const result = await cursor.toArray();
      res.send(result);
    });
    app.get("/cart", async (req, res) => {
      const cursor = cartCol.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/items/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await itemsCol.findOne(query);
      res.send(result);
    });

    //UPDATE
    app.patch("/items/:id", async (req, res) => {
      const id = req.params.id;
      const updatedItem = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: {
          title: updatedItem.title,
          short: updatedItem.short,
          full: updatedItem.full,
          price: updatedItem.price,
          quantity: updatedItem.quantity,
          location: updatedItem.location,
          image: updatedItem.image,
        },
      };
      const options = {};
      const result = await itemsCol.updateOne(query, update, options);
      res.send(result);
    });

    //DELETE

    app.delete("/items/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await itemsCol.deleteOne(query);
      res.send(result);
    });
    app.delete("/cart/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await cartCol.deleteOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

//
