
const express = require("express");
const cors = require("cors");
require("./db/config");

const User = require("./db/User");
const Product = require("./db/Product");
const Jwt = require("jsonwebtoken");

const app = express();

const jwtKey = process.env.JWT_SECRET || "e-comm";

app.use(express.json());

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Register User
app.post("/register", async (req, res) => {
  try {
    let user = new User(req.body);
    let result = await user.save();

    result = result.toObject();
    delete result.password;

    Jwt.sign(
      { result },
      jwtKey,
      { expiresIn: "2h" },
      (err, token) => {
        if (err) {
          return res.status(500).send({
            result: "Something went wrong."
          });
        }

        res.send({ result, auth: token });
      }
    );
  } catch (error) {
    res.status(500).send({ result: "Registration failed." });
  }
});

// Login User
app.post("/login", async (req, res) => {
  try {
    if (req.body.password && req.body.email) {
      let user = await User.findOne({
        email: req.body.email,
        password: req.body.password
      }).select("-password");

      if (user) {
        Jwt.sign(
          { user },
          jwtKey,
          { expiresIn: "2h" },
          (err, token) => {
            if (err) {
              return res.status(500).send({
                result: "Something went wrong."
              });
            }

            res.send({ user, auth: token });
          }
        );
      } else {
        res.status(401).send({ result: "Invalid email or password." });
      }
    } else {
      res.status(400).send({ result: "Email and password required." });
    }
  } catch (error) {
    res.status(500).send({ result: "Login failed." });
  }
});

// Add Product
app.post("/add-product", verifyToken, async (req, res) => {
  try {
    let product = new Product(req.body);
    let result = await product.save();
    res.send(result);
  } catch (error) {
    res.status(500).send({ result: "Product could not be added." });
  }
});

// Get All Products
app.get("/products", verifyToken, async (req, res) => {
  try {
    let products = await Product.find();
    res.send(products);
  } catch (error) {
    res.status(500).send({ result: "Unable to fetch products." });
  }
});

// Delete Product
app.delete("/products/:id", verifyToken, async (req, res) => {
  try {
    const result = await Product.deleteOne({ _id: req.params.id });
    res.send(result);
  } catch (error) {
    res.status(500).send({ result: "Unable to delete product." });
  }
});

// Get Single Product
app.get("/products/:id", verifyToken, async (req, res) => {
  try {
    let result = await Product.findOne({ _id: req.params.id });

    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ result: "No record found." });
    }
  } catch (error) {
    res.status(500).send({ result: "Unable to fetch product." });
  }
});

// Update Product
app.put("/products/:id", verifyToken, async (req, res) => {
  try {
    let result = await Product.updateOne(
      { _id: req.params.id },
      { $set: req.body }
    );

    res.send(result);
  } catch (error) {
    res.status(500).send({ result: "Unable to update product." });
  }
});

// Search Product
app.get("/search/:key", verifyToken, async (req, res) => {
  try {
    let result = await Product.find({
      $or: [
        { name: { $regex: req.params.key, $options: "i" } },
        { company: { $regex: req.params.key, $options: "i" } },
        { category: { $regex: req.params.key, $options: "i" } }
      ]
    });

    res.send(result);
  } catch (error) {
    res.status(500).send({ result: "Search failed." });
  }
});

// JWT Middleware
function verifyToken(req, res, next) {
  let token = req.headers["authorization"];

  if (!token) {
    return res.status(401).send({
      result: "Please add token with header."
    });
  }

  if (token.startsWith("Bearer ")) {
    token = token.slice(7);
  }

  Jwt.verify(token, jwtKey, (err, valid) => {
    if (err) {
      return res.status(401).send({
        result: "Please provide valid token."
      });
    }

    next();
  });
}

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
