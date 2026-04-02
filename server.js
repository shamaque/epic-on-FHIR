const express = require("express")
const path = require("path")
const axios = require("axios")   // ✅ FIX: Import axios

const app = express()

// Serve static files
app.use(express.static("public"))

// ✅ Route MUST be before listen
app.get("/api/external-api", async (req, res) => {
    try {
        const { patientId } = req.query

        if (!patientId) {
            return res.status(400).json({ error: "Missing patientId" })
        }

        console.log("Calling Mirth for:", patientId)

        const response = await axios.get("http://localhost:8990/VitalPDF/", {
            params: {
                patientId: patientId
            }
        })

        res.json({
            pdfBase64: response.data
        })

    } catch (error) {
        console.error("Error:", error.message)
        res.status(500).json({ error: "Failed to fetch PDF" })
    }
})

// Use dynamic port
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`SMART App running at http://localhost:${PORT}`)
})