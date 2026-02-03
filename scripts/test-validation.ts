
import { RiskSchema } from '../src/lib/schemas';

const validRisk = {
    title: "Database Failure",
    description: "Main DB goes down",
    likelihood: 4,
    impact: 5,
    category: "Operational",
    status: "OPEN"
};

const invalidRisk = {
    title: "Ty", // Too short
    likelihood: 10, // Too high
    impact: 0 // Too low
};

console.log("Testing Valid Risk...");
const result1 = RiskSchema.safeParse(validRisk);
if (result1.success) {
    console.log("✅ Valid Risk Passed");
} else {
    console.error("❌ Valid Risk Failed", result1.error);
}

console.log("\nTesting Invalid Risk...");
const result2 = RiskSchema.safeParse(invalidRisk);
if (!result2.success) {
    console.log("✅ Invalid Risk Rejected Correctly");
    console.log(JSON.stringify(result2.error.flatten(), null, 2));
} else {
    console.error("❌ Invalid Risk Passed (Should Fail)");
}
