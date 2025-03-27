export default async function handler(req, res) {
    if (req.method !== "GET") {
        return res.status(405).json({ error: "Method not allowed" });
    }
    try {

        res.status(200).send("Server is Up and Running... 🚀");
    }
    catch (error) {
        console.error("Root error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}
    
