/**
 * =====================================================================
 * fileHelper.js
 * =====================================================================
 * PURPOSE:
 *   This module centralizes ALL interaction with the "students.json"
 *   file. Instead of hardcoding a students array in memory (as a naive
 *   implementation would), every controller function reads from and
 *   writes to this JSON file on disk. This satisfies "Bonus 2" of the
 *   assignment: persistent storage using the file system instead of
 *   an in-memory array.
 *
 *   Centralizing file access here also follows the clean-code principle
 *   of "separation of concerns" - controllers only worry about HTTP
 *   logic, while this file only worries about reading/writing data.
 * =====================================================================
 */

const fs = require("fs");
const path = require("path");

// Absolute path to the students.json file. Using path.join guarantees
// the path works correctly on any operating system (Windows/Linux/Mac).
const STUDENTS_FILE_PATH = path.join(__dirname, "..", "students.json");

// Default seed data so the API always has sample students on first run.
const DEFAULT_STUDENTS = [
  { id: 1, name: "Ahmed Hassan", age: 20, grade: "A" },
  { id: 2, name: "Sara Mohamed", age: 21, grade: "B" },
  { id: 3, name: "Omar Khaled", age: 19, grade: "A-" },
];

/**
 * ensureStudentsFile
 * ---------------------------------------------------------------------
 * PURPOSE: Checks whether students.json exists on disk. If not, creates
 *          it with the default seed data so the API works immediately
 *          after first clone + run.
 * INPUTS:  None.
 * OUTPUTS: Promise<void> - resolves when the file is ready.
 * ---------------------------------------------------------------------
 */
function ensureStudentsFile() {
  return new Promise((resolve, reject) => {
    fs.access(STUDENTS_FILE_PATH, fs.constants.F_OK, (err) => {
      if (err) {
        const jsonData = JSON.stringify(DEFAULT_STUDENTS, null, 2);
        fs.writeFile(STUDENTS_FILE_PATH, jsonData, "utf8", (writeErr) => {
          if (writeErr) {
            return reject(new Error(`Failed to create students.json: ${writeErr.message}`));
          }
          console.log("[seed] students.json created with default data.");
          resolve();
        });
      } else {
        resolve();
      }
    });
  });
}

/**
 * readStudentsFromFile
 * ---------------------------------------------------------------------
 * PURPOSE: Reads the students.json file and parses it into a JS array.
 * INPUTS:  None.
 * OUTPUS:  Promise<Array<Object>> - resolves with the array of student
 *          objects. Rejects with an Error if the file cannot be read
 *          or contains invalid JSON.
 *
 * We use the Promise-based fs.promises API here (built on top of the
 * same fs module) so that our controllers can use async/await, which
 * keeps the code readable and avoids "callback hell".
 * ---------------------------------------------------------------------
 */
function readStudentsFromFile() {
  return new Promise((resolve, reject) => {
    // fs.readFile is asynchronous and non-blocking. It takes:
    //   1) the file path
    //   2) the encoding ("utf8" so we get a string instead of a Buffer)
    //   3) a callback (err, data)
    fs.readFile(STUDENTS_FILE_PATH, "utf8", (err, data) => {
      if (err) {
        // If the file does not exist yet, treat it as an empty list
        // instead of crashing the server.
        if (err.code === "ENOENT") {
          return resolve([]);
        }
        return reject(new Error(`Failed to read students.json: ${err.message}`));
      }

      try {
        // The file stores JSON text, so we must parse it into a real
        // JavaScript array before we can use it.
        const students = data.trim() === "" ? [] : JSON.parse(data);
        resolve(students);
      } catch (parseError) {
        reject(new Error(`students.json contains invalid JSON: ${parseError.message}`));
      }
    });
  });
}

/**
 * writeStudentsToFile
 * ---------------------------------------------------------------------
 * PURPOSE: Overwrites students.json with the given array of students.
 * INPUTS:  students (Array<Object>) - the full, updated list to persist.
 * OUTPUTS: Promise<void> - resolves when the write succeeds, rejects
 *          with an Error otherwise.
 *
 * NOTE: fs.writeFile() completely replaces the file's content. This is
 * intentional here because we always read the full array, modify it in
 * memory, then save the full array back - which is the simplest and
 * safest strategy for a small JSON-file "database".
 * ---------------------------------------------------------------------
 */
function writeStudentsToFile(students) {
  return new Promise((resolve, reject) => {
    // JSON.stringify(..., null, 2) pretty-prints the JSON with 2-space
    // indentation, so the file stays human-readable when inspected.
    const jsonData = JSON.stringify(students, null, 2);

    fs.writeFile(STUDENTS_FILE_PATH, jsonData, "utf8", (err) => {
      if (err) {
        return reject(new Error(`Failed to write students.json: ${err.message}`));
      }
      resolve();
    });
  });
}

/**
 * getNextStudentId
 * ---------------------------------------------------------------------
 * PURPOSE: Calculates the next available unique ID for a new student.
 * INPUTS:  students (Array<Object>) - the current list of students.
 * OUTPUTS: Number - a new unique ID (highest existing ID + 1, or 1 if
 *          the list is empty).
 * ---------------------------------------------------------------------
 */
function getNextStudentId(students) {
  if (students.length === 0) return 1;
  const maxId = Math.max(...students.map((s) => s.id));
  return maxId + 1;
}

module.exports = {
  ensureStudentsFile,
  readStudentsFromFile,
  writeStudentsToFile,
  getNextStudentId,
};
