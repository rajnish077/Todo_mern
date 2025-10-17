// index.js (Improved)

import express from "express";
import { collectionName, connection } from "./dbconfig.js";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import { ObjectId } from "mongodb";

const app = express();

// 1. Middleware to parse incoming JSON data (You already had this, which is good!)
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173", credentials: true })); // Enable CORS for all routes
app.use(cookieParser()); // Middleware to parse cookies

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const db = await connection();
  const users = db.collection("users");

  const user = await users.findOne({ email, password });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // ✅ Create JWT token
  const token = jwt.sign(
    { id: user._id.toString(), email: user.email },
    "SecretKey",
    { expiresIn: "1h" }
  );

  // ✅ Clear any old cookie and set new one
  res.clearCookie("token", { path: "/" });
  res.cookie("token", token, {
    httpOnly: true,
    secure: false, // set true only in HTTPS production
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 1000,
  });

  // ✅ Return full user data
  res.status(200).json({
    success: true,
    message: "Login Successful",
    user: { _id: user._id, email: user.email, name: user.name || "" },
  });
});

app.post("/signup", async (req, res) => {
  const userData = req.body;
  if (userData.email && userData.password) {
    const db = await connection();
    const collection = await db.collection("users");
    const result = await collection.insertOne(userData);
    if (result) {
      jwt.sign(userData, "SecretKey", { expiresIn: "1h" }, (err, token) => {
        res
          .status(200)
          .send({ message: "Signup Successful", token, success: true });
      });
    }
  } else {
    res
      .status(400)
      .send({ message: "Email and Password are required", success: false });
  }
});

// Main Error Fix: Prevent insertion of empty data
app.post("/add_task", verifyJWTToken, async (req, res) => {
  // **FIX:** Check if the request body is empty or invalid
  const taskData = req.body;

  if (!taskData || Object.keys(taskData).length === 0) {
    // Send a 400 Bad Request error if the body is empty
    return res.status(400).send({
      error: "Request body is empty. Please provide task data.",
      success: false,
    });
  }

  try {
    const db = await connection();
    const collection = db.collection(collectionName);

    // You should validate the data here (e.g., ensure it has a 'title' field)
    // For now, we proceed with the insertion:
    const result = await collection.insertOne(taskData);

    // Respond with the ID of the inserted document for confirmation
    res.status(201).send({
      message: "Task added successfully",
      taskId: result.insertedId, // Use result.insertedId for better client confirmation
      success: true,
    });
  } catch (error) {
    console.error("MongoDB Insertion Error:", error);
    // Send a 500 Internal Server Error if the DB operation fails
    res.status(500).send({
      error: "Failed to insert task due to a server error.",
      success: false,
    });
  }
});

app.get("/tasks", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);
  const result = await collection.find({}).toArray();

  if (result) {
    res.send({
      message: "Task list fetched successfully",
      success: true,
      result,
    });
  } else {
    res.send({ message: "No tasks found", success: false });
  }
});

app.get("/task/:id", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const id = req.params.id;
  const collection = db.collection(collectionName);
  const result = await collection.findOne({ _id: new ObjectId(id) });

  if (result) {
    res.send({ message: "Task fetched Successfully", success: true, result });
  } else {
    res.send({ message: "No task found", success: false });
  }
});

app.put("/update_task", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);
  const { _id, ...fields } = req.body;
  const update = { $set: fields };
  const result = await collection.updateOne({ _id: new ObjectId(_id) }, update);
  console.log(req.body);

  if (result) {
    res.send({ message: "Task updated successfully", success: true, result });
  } else {
    res.send({ message: "No tasks found", success: false });
  }
});

app.delete("/delete_task/:id", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const id = req.params.id;
  const collection = db.collection(collectionName);
  const result = await collection.deleteOne({ _id: new ObjectId(id) });

  if (result) {
    res.send({ message: "Task Deleted Successfully", success: true, result });
  } else {
    res.send({ message: "Error: Try after sometimes", success: false });
  }
});

app.delete("/delete_multiple", verifyJWTToken, async (req, res) => {
  const db = await connection();
  const ids = req.body;
  const deleteTaskIds = ids.map((id) => new ObjectId(id));
  console.log(ids);

  const collection = db.collection(collectionName);
  const result = await collection.deleteMany({ _id: { $in: deleteTaskIds } });

  if (result) {
    res.send({
      message: "Multiple Selected Task Deleted Successfully",
      success: true,
    });
  } else {
    res.send({ message: "Error: Try after sometimes", success: false });
  }
});

function verifyJWTToken(req, res, next) {
  try {
    const token = req.cookies?.token; // safely read token from cookies

    // 🧩 Check if token exists
    if (!token) {
      return res.status(401).send({
        message: "Unauthorized: Token missing",
        success: false,
      });
    }

    // 🔐 Verify token validity
    jwt.verify(token, "SecretKey", (err, decoded) => {
      if (err) {
        return res.status(403).send({
          message: "Unauthorized: Invalid or expired token",
          success: false,
        });
      }

      // ✅ Store decoded user info for later use in routes
      req.user = decoded;

      // Continue to next middleware or route
      next();
    });
  } catch (error) {
    console.error("Error verifying JWT token:", error);
    return res.status(500).send({
      message: "Server Error while verifying token",
      success: false,
    });
  }
}

app.listen(5000, () => {
  console.log("Server is running on port 5000");
});
