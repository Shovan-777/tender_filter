
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const TENDER_API =
  "https://bolpatra.gov.np/api/v1/tenders";

const DISTRICT_API =
  "https://bolpatra.gov.np/api/v1/federal/districts";

// Get districts
app.get("/api/districts", async (req, res) => {
    try {
        const response = await fetch(DISTRICT_API);
        const data = await response.json();

        res.json(data);
    } catch (error) {
        res.status(500).json({
            error: "Failed to fetch districts"
        });
    }
});

// Get goods tenders

app.get("/api/tenders", async (req, res) => {
    try {
        const params = new URLSearchParams({
            category: req.query.category || "GOODS",
            ordering: req.query.ordering || "newest",
            page: req.query.page || "1",
            status: req.query.status || "ALL"
        });

        if (req.query.district) {
            params.append("district", req.query.district);
        }

        const response = await fetch(
            `${TENDER_API}?${params.toString()}`
        );

        if (!response.ok) {
            return res.status(response.status).json({
                error: "Bolpatra API request failed"
            });
        }

        const data = await response.json();

        res.json(data);

    } catch (error) {
        console.error("Tender API error:", error);

        res.status(500).json({
            error: "Failed to fetch tenders"
        });
    }
});


app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
