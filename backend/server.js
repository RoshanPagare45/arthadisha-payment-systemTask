const express = require("express");
const cors = require("cors");

const { connectDatabase } = require("./config/database");
const receiptRoutes = require("./routes/receiptRoutes");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());


// Receipt API
app.use("/api/receipts", receiptRoutes);


const PORT = process.env.PORT || 5000;


app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Arthadisha Receipt API is running."
    });

});


async function startServer() {

    try {

        await connectDatabase();

        app.listen(PORT, () => {

            console.log(
                `🚀 Server running on http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error(
            "❌ Server could not start because database connection failed."
        );

        process.exit(1);

    }

}


startServer();