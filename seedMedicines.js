const mongoose = require("mongoose");
const Medicine = require("./models/Medicine"); // adjust path if needed

// 🔗 Connect DB
mongoose.connect("mongodb+srv://simonkampad_db_user:ocXNbI4jthwAaU70@cluster0.r3qw8uh.mongodb.net/Doctor?retryWrites=true&w=majority")
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

// 📦 Your medicine data (PASTE YOUR FULL JSON HERE)
const medicines = require("./medicinesData.json");
// OR paste directly as array if you don't want separate file

// 🚀 Insert Function
const seedDB = async () => {
    try {
        for (let med of medicines) {
            await Medicine.updateOne(
                { genericName: med.genericName }, // avoid duplicates
                { $set: med },
                { upsert: true }
            );
        }

        console.log("✅ Medicines inserted/updated successfully");
        mongoose.connection.close();

    } catch (err) {
        console.log("❌ Error:", err);
    }
};

seedDB();