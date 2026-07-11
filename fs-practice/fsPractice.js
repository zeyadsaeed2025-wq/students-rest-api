/**
 * =====================================================================
 * fsPractice.js
 * =====================================================================
 * PURPOSE (Assignment Part 2 - File System Practice):
 *   Demonstrates, step by step, using ONLY the built-in "fs" module:
 *     1. Create a new file
 *     2. Write initial content into it
 *     3. Read the file contents
 *     4. Append additional content without deleting old content
 *     5. Read the updated content
 *     6. Delete the file
 *     7. Handle all possible errors
 *     8. Print a meaningful console message for every operation
 *
 * HOW TO RUN:
 *   node fs-practice/fsPractice.js
 *
 * DESIGN NOTE:
 *   Each fs operation is wrapped in its own function so the steps run
 *   in a clear, guaranteed order (fs methods are asynchronous, so
 *   without chaining them explicitly they could run out of order).
 * =====================================================================
 */

const fs = require("fs");
const path = require("path");

// The practice file lives in this same folder for easy cleanup.
const PRACTICE_FILE = path.join(__dirname, "practice-file.txt");

/**
 * step1_createAndWriteFile
 * ---------------------------------------------------------------------
 * Uses fs.writeFile() to create the file (if missing) and write the
 * initial content into it. Because writeFile creates the file when it
 * doesn't already exist, "create" and "write initial content" happen
 * together here, which mirrors how writeFile is normally used.
 * ---------------------------------------------------------------------
 */
function step1_createAndWriteFile(callback) {
  const initialContent = "Step 1: This is the initial content of the file.\n";

  fs.writeFile(PRACTICE_FILE, initialContent, "utf8", (err) => {
    if (err) {
      console.error("❌ [writeFile] Failed to create/write file:", err.message);
      return callback(err);
    }
    console.log("✅ [writeFile] File created and initial content written.");
    callback(null);
  });
}

/**
 * step2_readFile
 * ---------------------------------------------------------------------
 * Uses fs.readFile() to read and print whatever is currently in the
 * file, confirming step 1 worked correctly.
 * ---------------------------------------------------------------------
 */
function step2_readFile(callback) {
  fs.readFile(PRACTICE_FILE, "utf8", (err, data) => {
    if (err) {
      console.error("❌ [readFile] Failed to read file:", err.message);
      return callback(err);
    }
    console.log("✅ [readFile] Current file contents:");
    console.log("---------------------------------------------");
    console.log(data);
    console.log("---------------------------------------------");
    callback(null);
  });
}

/**
 * step3_appendToFile
 * ---------------------------------------------------------------------
 * Uses fs.appendFile() to add more text WITHOUT erasing the content
 * written in step 1.
 * ---------------------------------------------------------------------
 */
function step3_appendToFile(callback) {
  const additionalContent = "Step 3: This line was appended afterwards.\n";

  fs.appendFile(PRACTICE_FILE, additionalContent, "utf8", (err) => {
    if (err) {
      console.error("❌ [appendFile] Failed to append to file:", err.message);
      return callback(err);
    }
    console.log("✅ [appendFile] Additional content appended (old content preserved).");
    callback(null);
  });
}

/**
 * step4_readUpdatedFile
 * ---------------------------------------------------------------------
 * Uses fs.readFile() again to prove that the file now contains BOTH
 * the original and the appended content.
 * ---------------------------------------------------------------------
 */
function step4_readUpdatedFile(callback) {
  fs.readFile(PRACTICE_FILE, "utf8", (err, data) => {
    if (err) {
      console.error("❌ [readFile] Failed to read updated file:", err.message);
      return callback(err);
    }
    console.log("✅ [readFile] Updated file contents:");
    console.log("---------------------------------------------");
    console.log(data);
    console.log("---------------------------------------------");
    callback(null);
  });
}

/**
 * step5_deleteFile
 * ---------------------------------------------------------------------
 * Uses fs.unlink() to delete the practice file, cleaning up after the
 * demonstration.
 * ---------------------------------------------------------------------
 */
function step5_deleteFile(callback) {
  fs.unlink(PRACTICE_FILE, (err) => {
    if (err) {
      console.error("❌ [unlink] Failed to delete file:", err.message);
      return callback(err);
    }
    console.log("✅ [unlink] File deleted successfully.");
    callback(null);
  });
}

/**
 * runDemo
 * ---------------------------------------------------------------------
 * Runs all five steps in strict sequence, stopping immediately and
 * printing a clear error if any step fails.
 * ---------------------------------------------------------------------
 */
function runDemo() {
  console.log("\n=== Starting fs module practice demo ===\n");

  step1_createAndWriteFile((err) => {
    if (err) return;

    step2_readFile((err) => {
      if (err) return;

      step3_appendToFile((err) => {
        if (err) return;

        step4_readUpdatedFile((err) => {
          if (err) return;

          step5_deleteFile((err) => {
            if (err) return;
            console.log("\n=== fs module practice demo finished successfully ===\n");
          });
        });
      });
    });
  });
}

runDemo();
