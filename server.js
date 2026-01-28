const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, "database.json");

app.use(express.json());

/* Utility: Read JSON file */
const readData = async () => {
  const data = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(data || "[]");
};

/* Utility: Write JSON file */
const writeData = async (data) => {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
};

/* ================= GET ALL DATA ================= */
app.get("/allData", async (req, res) => {
  try {
    const result = await readData();
    res.status(200).json({
      success: true,
      message: "Data fetched successfully",
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.post("/addData", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const result = await readData();

    const existUser = result.find(user => user.email === email);
    if (existUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists"
      });
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password
    };

    result.push(newUser);
    await writeData(result);

    res.status(201).json({
      success: true,
      message: "Data added successfully",
      data: newUser
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


app.put("/updateData/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await readData();

    const index = result.findIndex(user => user.id === id);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    result[index] = {
      ...result[index],
      ...req.body
    };

    await writeData(result);

    res.status(200).json({
      success: true,
      message: "Data updated successfully",
      data: result[index]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


app.delete("/delete/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await readData();

    const index = result.findIndex(user => user.id === id);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const deletedUser = result.splice(index, 1);
    await writeData(result);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: deletedUser[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
 