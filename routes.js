const express = require("express");
const redisClient = require("./redisClient");
const urlDB = require("./database");
const generateShortCode = require("./utils");

const router = express.Router();

// API 1: Create short URL
router.post("/shorten", async (req, res) => {
  const { longUrl } = req.body;

  const shortCode = generateShortCode();
  urlDB.set(shortCode, longUrl);

  await redisClient.set(shortCode, longUrl);

  res.json({
    shortUrl: `http://localhost:3000/${shortCode}`,
  });
});

// API 2: Redirect short URL
router.get("/:code", async (req, res) => {
  const code = req.params.code;

  let longUrl = await redisClient.get(code);

  if (!longUrl) {
    longUrl = urlDB.get(code);

    if (!longUrl) {
      return res.status(404).send("URL not found");
    }

    await redisClient.set(code, longUrl);
  }

  res.redirect(longUrl);
});

// ✅ THIS MUST BE EXACTLY THIS LINE
module.exports = router;
