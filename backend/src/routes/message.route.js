import express from "express";

const router = express.Router();

router.get("/send"),(req,res) => {
    return res.status(200).json({
    message: "Message endpoint reached",
    description: "This endpoint"
});
    
}
export default router;