import { spawn } from "child_process";
import { resolve } from "path";

// Helper for delaying execution
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTest() {
  console.log("⚙️  [QA Test Suite] Launching Crownridge LLP backend integration and security test runner...");

  // Start server as child process
  const serverProcess = spawn("npx", ["tsx", "server.ts"], {
    env: { ...process.env, NODE_ENV: "development", PORT: "3000" },
    shell: true
  });

  serverProcess.stdout.on("data", (data) => {
    console.log(`[Server Out] ${data.toString().trim()}`);
  });

  serverProcess.stderr.on("data", (data) => {
    console.error(`[Server Err] ${data.toString().trim()}`);
  });

  // Give server 5 seconds to boot and seed databases
  await delay(5000);

  const baseUrl = "http://localhost:3000";
  const uniqueId = Date.now().toString(36);
  const testEmail = `qa_analyst_${uniqueId}@crownridge.com`;
  const testPassword = "StrongQA123!_";
  let token = "";
  let estimationId = "";

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    cases: [] as { name: string; status: "PASS" | "FAIL"; details?: string }[]
  };

  const addResult = (name: string, passed: boolean, details?: string) => {
    results.total++;
    if (passed) {
      results.passed++;
      results.cases.push({ name, status: "PASS", details });
      console.log(`✅ [TEST PASS] ${name}`);
    } else {
      results.failed++;
      results.cases.push({ name, status: "FAIL", details });
      console.error(`❌ [TEST FAIL] ${name}${details ? ` - ${details}` : ""}`);
    }
  };

  try {
    // 1. Register with Invalid Password (Security Checklist)
    try {
      const regInvalidRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          password: "weak",
          fullName: "QA Tester"
        })
      });
      addResult(
        "Auth: Rejection of weak passwords",
        regInvalidRes.status === 400,
        `Expected 400, got ${regInvalidRes.status}`
      );
    } catch (e: any) {
      addResult("Auth: Rejection of weak passwords", false, e.message);
    }

    // 2. Register with Valid Credentials
    try {
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword,
          fullName: "Lead QA Analyst"
        })
      });
      const data = await regRes.json();
      addResult(
        "Auth: Successful user registration",
        regRes.status === 201 && !!data.token,
        `Expected 210 with token, got ${regRes.status}`
      );
    } catch (e: any) {
      addResult("Auth: Successful user registration", false, e.message);
    }

    // 3. User Login & Token Retrieval
    try {
      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword
        })
      });
      const data = await loginRes.json();
      token = data.token;
      addResult(
        "Auth: User login and JWT issue",
        loginRes.status === 200 && !!token,
        `Expected 200 with token, got ${loginRes.status}`
      );
    } catch (e: any) {
      addResult("Auth: User login and JWT issue", false, e.message);
    }

    // 4. Fetch Templates list (requires authorization)
    try {
      const templatesRes = await fetch(`${baseUrl}/api/templates`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await templatesRes.json();
      addResult(
        "API: Fetch pre-configured regulatory templates",
        templatesRes.status === 200 && Array.isArray(data),
        `Expected 200 with list, got ${templatesRes.status}`
      );
    } catch (e: any) {
      addResult("API: Fetch pre-configured regulatory templates", false, e.message);
    }

    // 5. Input Validation Layer: Rejects execution parameters (Req 2)
    try {
      const badGenerateRes = await fetch(`${baseUrl}/api/estimations/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          projectName: "Vizag Highway Expansion Phase III",
          projectType: "Road and Highways",
          location: "Andhra Pradesh",
          regulatoryAuthority: "NHAI / AP Single Window",
          requiredApprovals: ["Government Environmental Clearance (EC)", "contractor mobilization"],
          projectDescription: "Statutory mapping with physical works"
        })
      });
      const data = await badGenerateRes.json();
      addResult(
        "Validator: Rejects physical construction/execution inputs",
        badGenerateRes.status === 400 && data.error === "Execution Timeline Rejected",
        `Expected 400 with Execution Timeline Rejected, got ${badGenerateRes.status}`
      );
    } catch (e: any) {
      addResult("Validator: Rejects physical construction/execution inputs", false, e.message);
    }

    // 6. Timeline Generation Pipeline with CPM Calculations (Req 3, 4)
    try {
      const goodGenerateRes = await fetch(`${baseUrl}/api/estimations/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          projectName: "Hyderabad Cybercity Block A",
          projectType: "Commercial Real Estate",
          location: "Telangana",
          regulatoryAuthority: "TS-iPASS Single Window",
          requiredApprovals: [
            "Consent to Establish (CTE) from SPCB",
            "Fire Services Provisional NOC"
          ],
          projectDescription: "Regulatory vetting for a high-rise commercial development",
          startDate: "2026-07-01",
          notes: "Testing hybrid calculation CPM engine"
        })
      });

      const data = await goodGenerateRes.json();
      estimationId = data.id;

      const hasCPM = data.calculationLogic && 
                     Array.isArray(data.calculationLogic.requiredApprovals) && 
                     data.calculationLogic.criticalPath;

      addResult(
        "AI Solver: Dynamic timeline generation and CPM scheduling",
        goodGenerateRes.status === 201 && !!estimationId && !!hasCPM,
        `Expected 201 with valid estimation and CPM details, got ${goodGenerateRes.status}`
      );
    } catch (e: any) {
      addResult("AI Solver: Dynamic timeline generation and CPM scheduling", false, e.message);
    }

    // 7. Feedback persistence
    try {
      const feedbackRes = await fetch(`${baseUrl}/api/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          email: testEmail,
          feedbackText: "Dynamic CPM timelines are incredibly consistent!",
          rating: 5,
          recommendScore: 9,
          category: "Estimation Engine"
        })
      });
      addResult(
        "Database: Persist user feedback",
        feedbackRes.status === 201,
        `Expected 201, got ${feedbackRes.status}`
      );
    } catch (e: any) {
      addResult("Database: Persist user feedback", false, e.message);
    }

    // 8. Live Analytics
    try {
      const analyticsRes = await fetch(`${baseUrl}/api/analytics`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await analyticsRes.json();
      addResult(
        "Database: Retrieve real-time analytics indicators",
        analyticsRes.status === 200 && data.total_estimations !== undefined,
        `Expected 200 with counts, got ${analyticsRes.status}`
      );
    } catch (e: any) {
      addResult("Database: Retrieve real-time analytics indicators", false, e.message);
    }

  } catch (globalErr: any) {
    console.error("❌ Test script encountered a global exception:", globalErr);
  } finally {
    // Teardown server subprocess
    console.log("Stopping test server subprocess...");
    serverProcess.kill();
    await delay(1500);

    // Print summary report
    console.log("\n=======================================================");
    console.log("            CROWNRIDGE LLP SYSTEM TEST REPORT          ");
    console.log("=======================================================");
    results.cases.forEach((c) => {
      console.log(`[${c.status}] ${c.name}`);
    });
    console.log("-------------------------------------------------------");
    console.log(`TOTAL RUNS: ${results.total} | PASSED: ${results.passed} | FAILED: ${results.failed}`);
    console.log("=======================================================\n");

    if (results.failed > 0) {
      process.exit(1);
    } else {
      console.log("🎉 All QA integration and validation checks passed successfully!");
      process.exit(0);
    }
  }
}

runTest();
