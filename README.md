# Students REST API — Node.js `fs` + `http` Modules (No Express)

A learning project that builds a **complete REST API** for managing students
using **only Node.js core modules** (`fs` and `http`) — no frameworks like
Express are used anywhere in this project.

It covers:

- **Part 1:** Research and explanation of `fs.readFile`, `fs.writeFile`,
  `fs.appendFile`, `fs.unlink` (see [`fs-practice/RESEARCH.md`](./fs-practice/RESEARCH.md))
- **Part 2:** A hands-on script exercising all four methods
  (see [`fs-practice/fsPractice.js`](./fs-practice/fsPractice.js))
- **Part 3:** A raw HTTP REST API for CRUD operations on students
- **Bonus 1:** `GET /student?id=` to fetch a single student
- **Bonus 2:** Data is persisted in `students.json` on disk instead of an
  in-memory array

---

## 📁 Folder Structure

```
project/
│
├── index.js                     # HTTP server entry point (http.createServer)
├── package.json                 # Project metadata & npm scripts
├── students.json                # Persistent data store (Bonus 2)
├── README.md                    # This file
├── postman_collection.json      # Importable Postman collection
│
├── routes/
│   └── studentRoutes.js         # Maps method + path -> controller function
│
├── controllers/
│   └── studentController.js     # Business logic for each endpoint
│
├── utils/
│   ├── fileHelper.js            # Reads/writes students.json (fs wrapper)
│   └── requestHelper.js         # Manual JSON body parsing + response helper
│
├── fs-practice/
│   ├── RESEARCH.md              # Part 1 - fs methods research/explanation
│   └── fsPractice.js            # Part 2 - hands-on fs demo script
│
└── screenshots/
    ├── get-students.png         # (placeholder) Postman screenshot
    ├── post-student.png         # (placeholder) Postman screenshot
    ├── put-student.png          # (placeholder) Postman screenshot
    └── delete-student.png       # (placeholder) Postman screenshot
```

---

## ⚙️ Installation

This project has **zero external dependencies** — it only uses Node.js
built-in modules (`fs`, `http`, `url`, `path`). You still need to run
`npm install` to be consistent with standard Node.js project setup (it will
simply confirm there is nothing to install).

```bash
git clone <your-repo-url>
cd project
npm install
```

**Requirements:** Node.js v14 or later.

---

## ▶️ Running the Project

### Run the REST API server

```bash
node index.js
```

You should see:

```
=====================================================
  Students REST API running at http://localhost:3000
  Available endpoints:
    GET    /students        - list all students
    GET    /student?id=1    - get one student (Bonus 1)
    POST   /students        - create a student
    PUT    /students        - update a student
    DELETE /students        - delete a student
=====================================================
```

The server listens on **http://localhost:3000**.

### Run the Part 2 `fs` practice demo (standalone)

```bash
node fs-practice/fsPractice.js
```

This runs independently of the server and prints each file-system step
(create → write → read → append → read → delete) to the console.

---

## 🌐 API Endpoints

| Method | Endpoint          | Description                          | Success Status |
|--------|-------------------|---------------------------------------|-----------------|
| GET    | `/students`       | Return all students                   | 200 |
| GET    | `/student?id=1`   | Return a single student by id (Bonus) | 200 |
| POST   | `/students`       | Create a new student                  | 201 |
| PUT    | `/students`       | Update an existing student (by `id` in body) | 200 |
| DELETE | `/students`       | Delete a student (by `id` in body)    | 200 |

**Student object shape:**
```json
{
  "id": 1,
  "name": "Ahmed Hassan",
  "age": 20,
  "grade": "A"
}
```

### Error Handling

| Scenario | Status Code |
|---|---|
| Unknown route (e.g. `/foo`) | 404 |
| Known route, unsupported HTTP method (e.g. `PATCH /students`) | 405 |
| Missing required field(s) in body | 400 |
| Malformed JSON in request body | 400 |
| Missing `id` on PUT/DELETE, or missing `id` query param on GET /student | 400 |
| `id` does not match any student | 404 |
| Unexpected server error | 500 |

All responses are JSON and follow this shape:

```json
{ "success": true,  "data": { ... } }
{ "success": false, "message": "..." }
```

---

## 🧪 Testing with Postman

Import [`postman_collection.json`](./postman_collection.json) directly into
Postman (**File → Import**), or follow the manual examples below. Make sure
`node index.js` is running first.

### 1. GET all students

- **URL:** `http://localhost:3000/students`
- **Method:** `GET`
- **Headers:** none required
- **Body:** none
- **Expected Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    { "id": 1, "name": "Ahmed Hassan", "age": 20, "grade": "A" },
    { "id": 2, "name": "Sara Mohamed", "age": 21, "grade": "B" },
    { "id": 3, "name": "Omar Khaled", "age": 19, "grade": "A-" }
  ]
}
```

### 2. GET single student (Bonus 1)

- **URL:** `http://localhost:3000/student?id=1`
- **Method:** `GET`
- **Headers:** none required
- **Body:** none
- **Expected Response (200):**
```json
{
  "success": true,
  "data": { "id": 1, "name": "Ahmed Hassan", "age": 20, "grade": "A" }
}
```
- **id not found → 404:** `{ "success": false, "message": "No student found with id 999." }`

### 3. POST create a student

- **URL:** `http://localhost:3000/students`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "name": "Layla Ahmed",
  "age": 22,
  "grade": "A"
}
```
- **Expected Response (201):**
```json
{
  "success": true,
  "message": "Student created successfully.",
  "data": { "id": 4, "name": "Layla Ahmed", "age": 22, "grade": "A" }
}
```
- **Invalid input (missing `age`) → 400:** `{ "success": false, "message": "'age' must be a positive number." }`

### 4. PUT update a student

- **URL:** `http://localhost:3000/students`
- **Method:** `PUT`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "id": 1,
  "grade": "A+"
}
```
- **Expected Response (200):**
```json
{
  "success": true,
  "message": "Student updated successfully.",
  "data": { "id": 1, "name": "Ahmed Hassan", "age": 20, "grade": "A+" }
}
```
- **Missing `id` → 400:** `{ "success": false, "message": "'id' is required to update a student." }`

### 5. DELETE a student

- **URL:** `http://localhost:3000/students`
- **Method:** `DELETE`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
```json
{ "id": 4 }
```
- **Expected Response (200):**
```json
{
  "success": true,
  "message": "Student deleted successfully.",
  "data": { "id": 4, "name": "Layla Ahmed", "age": 22, "grade": "A" }
}
```
- **`id` not found → 404:** `{ "success": false, "message": "No student found with id 999." }`

### 6. Error cases to try in Postman

| Test | How | Expected |
|---|---|---|
| Invalid route | `GET http://localhost:3000/nope` | 404 |
| Invalid method | `PATCH http://localhost:3000/students` | 405 |
| Malformed JSON | `POST /students` with body `{ bad json` | 400 |

---

## 📸 Screenshots

> Placeholders — replace these with your own Postman screenshots after
> testing locally.

- `screenshots/get-students.png` — GET /students response
- `screenshots/post-student.png` — POST /students response
- `screenshots/put-student.png` — PUT /students response
- `screenshots/delete-student.png` — DELETE /students response

---

## 🧼 Code Quality Notes

- No external dependencies — pure Node.js core modules only.
- Logic is separated into `routes/` (dispatch), `controllers/` (business
  logic), and `utils/` (reusable fs & request helpers).
- Every function has a comment block describing its purpose, inputs, and
  outputs.
- All async operations use `async/await` on top of Promise-wrapped `fs`
  calls for readability.
- Input validation and error handling are applied consistently across every
  endpoint.
