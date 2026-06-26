const express = require("express");
const router = express.Router();

const ChatBotController = require("../controller/chat");

router.post("/chat", ChatBotController.chat);

module.exports = router;