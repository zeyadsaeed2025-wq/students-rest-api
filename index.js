/**
 * =====================================================================
 * index.js
 * =====================================================================
 * PURPOSE:
 *   Entry point of the application. Creates a raw HTTP server using
 *   ONLY the built-in "http" module (Express.js is intentionally NOT
 *   used, per the assignment requirements), parses the URL for every
 *   incoming request, and delegates to studentRoutes.js for handling.
 *
 * HOW TO RUN:
 *   node index.js
 *   Server listens on http://localhost:3000
 * =====================================================================
 */

const http = require("http");
const { URL } = require("url");
const { handleStudentRoutes } = require("./routes/studentRoutes");
const { sendJsonResponse } = require("./utils/requestHelper");
const { ensureStudentsFile } = require("./utils/fileHelper");

const PORT = process.env.PORT || 3000;
const HOST = "localhost";

/**
 * requestListener
 * ---------------------------------------------------------------------
 * PURPOSE: The single callback passed to http.createServer(). Every
 *          incoming request (regardless of path/method) passes through
 *          here first.
 * INPUTS:  req (http.IncomingMessage), res (http.ServerResponse).
 * OUTPUTS: None directly - always sends a response.
 * ---------------------------------------------------------------------
 */
async function requestListener(req, res) {
  try {
    // req.url only contains the path + query string (e.g. "/student?id=1"),
    // so we build a full URL object to make parsing pathname/query easy
    // and reliable (avoids manual string splitting bugs).
    const parsedUrl = new URL(req.url, `http://${req.host || HOST}:${PORT}`);
    const pathname = parsedUrl.pathname;
    const queryParams = parsedUrl.searchParams;

    // Log every request for learning/debugging purposes.
    console.log(`[${new Date().toISOString()}] ${req.method} ${pathname}`);

    // Try to hand the request off to our student routes.
    const wasHandled = await handleStudentRoutes(req, res, pathname, queryParams);

    if (!wasHandled) {
      // No route matched this path at all -> 404 Not Found.
      sendJsonResponse(res, 404, {
        success: false,
        message: `Route ${pathname} not found. Available routes: GET/POST/PUT/DELETE /students, GET /student?id=`,
      });
    }
  } catch (err) {
    // Catch-all for any unexpected error (bugs, unhandled rejections, etc.)
    // so the server never crashes and the client always gets a response.
    console.error("Unhandled server error:", err);
    sendJsonResponse(res, 500, {
      success: false,
      message: "Internal server error.",
    });
  }
}

// Seed students.json if it does not exist, then start the server.
ensureStudentsFile()
  .then(() => {
    const server = http.createServer(requestListener);
    server.listen(PORT, HOST, () => {
      console.log("=====================================================");
      console.log(`  Students REST API running at http://${HOST}:${PORT}`);
      console.log("  Available endpoints:");
      console.log("    GET    /students        - list all students");
      console.log("    GET    /student?id=1    - get one student (Bonus 1)");
      console.log("    POST   /students        - create a student");
      console.log("    PUT    /students        - update a student");
      console.log("    DELETE /students        - delete a student");
      console.log("=====================================================");
    });
  })
  .catch((err) => {
    console.error("Failed to initialize data file:", err.message);
    process.exit(1);
  });
