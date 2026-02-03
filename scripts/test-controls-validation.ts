
import { ControlSchema } from '../src/lib/schemas';

const validControl = {
    controlCode: "AC-1",
    title: "Access Control Policy",
    description: "Policy checks",
    category: "Security",
    status: "DRAFT",
    automationPossible: true,
    automationLevel: "Manual"
};

const invalidControl = {
    controlCode: "A", // too short
    title: "Bad", // too short
    status: "INVALID_STATUS",
    automationPossible: "yes" // wrong type
};

console.log("Testing Valid Control...");
const result1 = ControlSchema.safeParse(validControl);
if (result1.success) {
    console.log("✅ Valid Control Passed");
} else {
    console.error("❌ Valid Control Failed", result1.error);
}

console.log("\nTesting Invalid Control...");
const result2 = ControlSchema.safeParse(invalidControl);
if (!result2.success) {
    console.log("✅ Invalid Control Rejected Correctly");
    console.log(JSON.stringify(result2.error.flatten(), null, 2));
} else {
    console.error("❌ Invalid Control Passed (Should Fail)");
}
