
const crypto = require('crypto');

function checkHash() {
    console.log("Testing SHA-256 Hashing...");
    const buffer = Buffer.from("Hello World, this is a test evidence file content.");
    const hashSum = crypto.createHash('sha256');
    hashSum.update(buffer);
    const hex = hashSum.digest('hex');

    console.log(`Input: "Hello World..."`);
    console.log(`Hash: ${hex}`);

    // Verify consistency
    const hashSum2 = crypto.createHash('sha256');
    hashSum2.update(buffer);
    const hex2 = hashSum2.digest('hex');

    if (hex === hex2) {
        console.log("✅ Hash calculation is consistent.");
    } else {
        console.error("❌ Hash calculation is INCONSISTENT!");
    }
}

checkHash();
