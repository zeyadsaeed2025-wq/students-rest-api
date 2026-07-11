/**
 * =====================================================================
 * studentController.js
 * =====================================================================
 * PURPOSE:
 *   Contains the business logic for every student-related endpoint:
 *   GET /students, GET /student?id=, POST /students, PUT /students,
 *   DELETE /students.
 *
 *   Each function receives (req, res) exactly like a normal Node http
 *   handler, reads/parses whatever it needs, talks to fileHelper.js
 *   to persist data in students.json, and uses requestHelper.js to
 *   send consistent JSON responses.
 * =====================================================================
 */

const { readStudentsFromFile, writeStudentsToFile, getNextStudentId } = require("../utils/fileHelper");
const { parseRequestBody, sendJsonResponse } = require("../utils/requestHelper");

/**
 * isValidStudentInput
 * ---------------------------------------------------------------------
 * PURPOSE: Validates the shape of student data sent by the client.
 * INPUTS:  data (Object) - candidate student fields { name, age, grade }.
 * OUTPUTS: { valid: Boolean, message: String } - whether the input is
 *          acceptable, and a human-readable reason if it is not.
 * ---------------------------------------------------------------------
 */
function isValidStudentInput(data, { requireAll = true } = {}) {
  if (!data || typeof data !== "object") {
    return { valid: false, message: "Request body must be a JSON object." };
  }

  const { name, age, grade } = data;

  if (requireAll || name !== undefined) {
    if (typeof name !== "string" || name.trim() === "") {
      return { valid: false, message: "'name' must be a non-empty string." };
    }
  }

  if (requireAll || age !== undefined) {
    if (typeof age !== "number" || Number.isNaN(age) || age <= 0) {
      return { valid: false, message: "'age' must be a positive number." };
    }
  }

  if (requireAll || grade !== undefined) {
    if (typeof grade !== "string" || grade.trim() === "") {
      return { valid: false, message: "'grade' must be a non-empty string." };
    }
  }

  return { valid: true, message: "" };
}

/**
 * getAllStudents
 * ---------------------------------------------------------------------
 * GET /students
 * PURPOSE: Returns the full list of students from students.json.
 * INPUTS:  req, res (http objects). No query/body needed.
 * OUTPUTS: 200 + JSON array of students, or 500 on file error.
 * ---------------------------------------------------------------------
 */
async function getAllStudents(req, res) {
  try {
    const students = await readStudentsFromFile();
    sendJsonResponse(res, 200, {
      success: true,
      count: students.length,
      data: students,
    });
  } catch (err) {
    sendJsonResponse(res, 500, { success: false, message: err.message });
  }
}

/**
 * getStudentById
 * ---------------------------------------------------------------------
 * GET /student?id=1   (Bonus 1)
 * PURPOSE: Returns a single student matching the given "id" query param.
 * INPUTS:  req (contains parsed URL with ?id=), res.
 * OUTPUTS: 200 + student object, 400 if id missing/invalid,
 *          404 if no student matches.
 * ---------------------------------------------------------------------
 */
async function getStudentById(req, res, queryParams) {
  try {
    const idParam = queryParams.get("id");

    if (!idParam) {
      return sendJsonResponse(res, 400, {
        success: false,
        message: "Missing required query parameter: 'id'. Example: /student?id=1",
      });
    }

    const id = Number(idParam);
    if (Number.isNaN(id)) {
      return sendJsonResponse(res, 400, { success: false, message: "'id' must be a number." });
    }

    const students = await readStudentsFromFile();
    const student = students.find((s) => s.id === id);

    if (!student) {
      return sendJsonResponse(res, 404, { success: false, message: `No student found with id ${id}.` });
    }

    sendJsonResponse(res, 200, { success: true, data: student });
  } catch (err) {
    sendJsonResponse(res, 500, { success: false, message: err.message });
  }
}

/**
 * createStudent
 * ---------------------------------------------------------------------
 * POST /students
 * PURPOSE: Adds a new student to students.json.
 * INPUTS:  req.body (parsed JSON) must contain { name, age, grade }.
 * OUTPUTS: 201 + created student, 400 on invalid/missing JSON or fields.
 * ---------------------------------------------------------------------
 */
async function createStudent(req, res) {
  let body;
  try {
    body = await parseRequestBody(req);
  } catch (err) {
    return sendJsonResponse(res, 400, { success: false, message: err.message });
  }

  const validation = isValidStudentInput(body, { requireAll: true });
  if (!validation.valid) {
    return sendJsonResponse(res, 400, { success: false, message: validation.message });
  }

  try {
    const students = await readStudentsFromFile();

    const newStudent = {
      id: getNextStudentId(students),
      name: body.name.trim(),
      age: body.age,
      grade: body.grade.trim(),
    };

    students.push(newStudent);
    await writeStudentsToFile(students);

    sendJsonResponse(res, 201, {
      success: true,
      message: "Student created successfully.",
      data: newStudent,
    });
  } catch (err) {
    sendJsonResponse(res, 500, { success: false, message: err.message });
  }
}

/**
 * updateStudent
 * ---------------------------------------------------------------------
 * PUT /students
 * PURPOSE: Updates an existing student's fields.
 * INPUTS:  req.body must contain "id" plus any of { name, age, grade }.
 * OUTPUTS: 200 + updated student, 400 on bad input, 404 if id not found.
 * ---------------------------------------------------------------------
 */
async function updateStudent(req, res) {
  let body;
  try {
    body = await parseRequestBody(req);
  } catch (err) {
    return sendJsonResponse(res, 400, { success: false, message: err.message });
  }

  if (body.id === undefined) {
    return sendJsonResponse(res, 400, { success: false, message: "'id' is required to update a student." });
  }

  const id = Number(body.id);
  if (Number.isNaN(id)) {
    return sendJsonResponse(res, 400, { success: false, message: "'id' must be a number." });
  }

  const validation = isValidStudentInput(body, { requireAll: false });
  if (!validation.valid) {
    return sendJsonResponse(res, 400, { success: false, message: validation.message });
  }

  try {
    const students = await readStudentsFromFile();
    const studentIndex = students.findIndex((s) => s.id === id);

    if (studentIndex === -1) {
      return sendJsonResponse(res, 404, { success: false, message: `No student found with id ${id}.` });
    }

    const existingStudent = students[studentIndex];
    const updatedStudent = {
      id: existingStudent.id,
      name: body.name !== undefined ? body.name.trim() : existingStudent.name,
      age: body.age !== undefined ? body.age : existingStudent.age,
      grade: body.grade !== undefined ? body.grade.trim() : existingStudent.grade,
    };

    students[studentIndex] = updatedStudent;
    await writeStudentsToFile(students);

    sendJsonResponse(res, 200, {
      success: true,
      message: "Student updated successfully.",
      data: updatedStudent,
    });
  } catch (err) {
    sendJsonResponse(res, 500, { success: false, message: err.message });
  }
}

/**
 * deleteStudent
 * ---------------------------------------------------------------------
 * DELETE /students
 * PURPOSE: Removes a student from students.json by id.
 * INPUTS:  req.body must contain { id }.
 * OUTPUTS: 200 on success, 400 on bad input, 404 if id not found.
 * ---------------------------------------------------------------------
 */
async function deleteStudent(req, res) {
  let body;
  try {
    body = await parseRequestBody(req);
  } catch (err) {
    return sendJsonResponse(res, 400, { success: false, message: err.message });
  }

  if (body.id === undefined) {
    return sendJsonResponse(res, 400, { success: false, message: "'id' is required to delete a student." });
  }

  const id = Number(body.id);
  if (Number.isNaN(id)) {
    return sendJsonResponse(res, 400, { success: false, message: "'id' must be a number." });
  }

  try {
    const students = await readStudentsFromFile();
    const studentIndex = students.findIndex((s) => s.id === id);

    if (studentIndex === -1) {
      return sendJsonResponse(res, 404, { success: false, message: `No student found with id ${id}.` });
    }

    const [deletedStudent] = students.splice(studentIndex, 1);
    await writeStudentsToFile(students);

    sendJsonResponse(res, 200, {
      success: true,
      message: "Student deleted successfully.",
      data: deletedStudent,
    });
  } catch (err) {
    sendJsonResponse(res, 500, { success: false, message: err.message });
  }
}

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
