/**
 * =====================================================================
 * studentRoutes.js
 * =====================================================================
 * PURPOSE:
 *   Since we are not using Express, there is no built-in router. This
 *   module manually inspects the request's URL pathname and HTTP
 *   method, then dispatches the request to the correct controller
 *   function. It also handles:
 *     - Unknown routes           -> 404
 *     - Known routes, wrong verb -> 405
 * =====================================================================
 */

const { sendJsonResponse } = require("../utils/requestHelper");
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");

/**
 * handleStudentRoutes
 * ---------------------------------------------------------------------
 * PURPOSE: Main router entry point called from index.js for every
 *          incoming request.
 * INPUTS:
 *   req (http.IncomingMessage)
 *   res (http.ServerResponse)
 *   pathname (String)        - e.g. "/students"
 *   queryParams (URLSearchParams) - parsed query string, e.g. ?id=1
 * OUTPUTS: None directly - always ends the response via sendJsonResponse,
 *          or returns false if the route was not recognized at all so
 *          index.js can respond with a generic 404.
 * ---------------------------------------------------------------------
 */
async function handleStudentRoutes(req, res, pathname, queryParams) {
  const method = req.method;

  // ---- Route: /students (collection endpoint) ----
  if (pathname === "/students") {
    switch (method) {
      case "GET":
        await getAllStudents(req, res);
        return true;
      case "POST":
        await createStudent(req, res);
        return true;
      case "PUT":
        await updateStudent(req, res);
        return true;
      case "DELETE":
        await deleteStudent(req, res);
        return true;
      default:
        // The path exists, but the HTTP verb is not supported on it.
        sendJsonResponse(res, 405, {
          success: false,
          message: `Method ${method} not allowed on /students. Allowed: GET, POST, PUT, DELETE.`,
        });
        return true;
    }
  }

  // ---- Route: /student?id= (Bonus 1 - single student lookup) ----
  if (pathname === "/student") {
    if (method === "GET") {
      await getStudentById(req, res, queryParams);
      return true;
    }
    sendJsonResponse(res, 405, {
      success: false,
      message: `Method ${method} not allowed on /student. Allowed: GET.`,
    });
    return true;
  }

  // Route not recognized at all - let the caller handle the 404.
  return false;
}

module.exports = { handleStudentRoutes };
