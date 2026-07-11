/**
 * =====================================================================
 * requestHelper.js
 * =====================================================================
 * PURPOSE:
 *   Since the assignment forbids using Express.js, we do not have
 *   access to convenient helpers like `req.body` or `res.json()`.
 *   This module recreates that convenience manually using only the
 *   built-in "http" module's raw Request/Response streams.
 * =====================================================================
 */

/**
 * parseRequestBody
 * ---------------------------------------------------------------------
 * PURPOSE: Manually reads and parses the JSON body of an incoming HTTP
 *          request. The Node.js "http" module delivers the request body
 *          as a stream of raw data chunks (Buffers) - it does NOT parse
 *          JSON automatically like Express does.
 * INPUTS:  req (http.IncomingMessage) - the raw request object.
 * OUTPUTS: Promise<Object> - resolves with the parsed JSON object.
 *          Resolves with an empty object {} if the body is empty.
 *          Rejects with an Error if the JSON is malformed.
 * ---------------------------------------------------------------------
 */
function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let rawData = "";

    // The "data" event fires every time a new chunk of the request
    // body arrives over the network. We accumulate these chunks into
    // a single string.
    req.on("data", (chunk) => {
      rawData += chunk.toString();

      // Basic safety guard: reject overly large payloads (1MB) to
      // avoid memory-exhaustion attacks on this simple server.
      if (rawData.length > 1e6) {
        req.destroy();
        reject(new Error("Request body too large"));
      }
    });

    // The "end" event fires once the entire body has been received.
    req.on("end", () => {
      if (rawData.trim() === "") {
        return resolve({});
      }
      try {
        const parsedBody = JSON.parse(rawData);
        resolve(parsedBody);
      } catch (err) {
        reject(new Error("Invalid JSON in request body"));
      }
    });

    // Handle low-level stream errors (e.g. client disconnects mid-request).
    req.on("error", (err) => {
      reject(err);
    });
  });
}

/**
 * sendJsonResponse
 * ---------------------------------------------------------------------
 * PURPOSE: Sends a JSON response with the correct headers and status
 *          code, avoiding repetitive boilerplate in every controller.
 * INPUTS:
 *   res (http.ServerResponse) - the raw response object.
 *   statusCode (Number)       - HTTP status code, e.g. 200, 201, 404.
 *   payload (Object|Array)    - the JS value to serialize as JSON.
 * OUTPUTS: None (writes directly to the response stream and ends it).
 * ---------------------------------------------------------------------
 */
function sendJsonResponse(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

module.exports = {
  parseRequestBody,
  sendJsonResponse,
};
