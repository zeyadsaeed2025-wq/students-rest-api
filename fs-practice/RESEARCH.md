# Part 1: Research - Node.js File System (`fs`) Methods

This document explains the four core asynchronous `fs` methods used throughout
this project. All examples use the **callback-based API** (the classic
Node.js style), which is what is demonstrated in `fsPractice.js`.

---

## 1. `fs.readFile()`

**What it does:**
Asynchronously reads the entire contents of a file into memory, without
blocking the rest of the program (Node.js keeps handling other requests/events
while the disk read happens in the background via libuv's thread pool).

**Syntax:**
```js
fs.readFile(path, options, callback);
```

**Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `path` | String \| Buffer \| URL \| file descriptor | Path to the file to read |
| `options` | String \| Object (optional) | Encoding (e.g. `"utf8"`) and/or flag. If omitted, returns a raw `Buffer` instead of a string |
| `callback` | Function | `(err, data) => {}` - called when the read finishes or fails |

**Return value:**
`undefined`. This method does not return anything directly - the result
is delivered asynchronously through the `callback`'s `data` argument.

**Practical example:**
```js
fs.readFile("notes.txt", "utf8", (err, data) => {
  if (err) {
    console.error("Could not read file:", err.message);
    return;
  }
  console.log("File contents:", data);
});
```

**Best practices:**
- Always specify an encoding (`"utf8"`) if you want a string; otherwise you
  get a `Buffer`.
- Always check `err` first before using `data`.
- For very large files, prefer streams (`fs.createReadStream`) instead of
  reading the whole file into memory at once.
- Never use the synchronous version (`fs.readFileSync`) inside a server's
  request handler, since it blocks the entire event loop for every
  connected client.

---

## 2. `fs.writeFile()`

**What it does:**
Asynchronously writes data to a file. **If the file already exists, its
entire content is replaced.** If it does not exist, it is created.

**Syntax:**
```js
fs.writeFile(file, data, options, callback);
```

**Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `file` | String \| Buffer \| URL \| file descriptor | Path of the file to write |
| `data` | String \| Buffer | The content to write |
| `options` | String \| Object (optional) | Encoding, file mode, and flag (default flag `"w"` = create/overwrite) |
| `callback` | Function | `(err) => {}` - called when the write finishes or fails |

**Return value:**
`undefined`. Success/failure is only reported via the `callback`'s `err`
argument (which is `null` on success).

**Practical example:**
```js
fs.writeFile("notes.txt", "Hello, world!", "utf8", (err) => {
  if (err) {
    console.error("Could not write file:", err.message);
    return;
  }
  console.log("File written successfully.");
});
```

**Best practices:**
- Remember this **overwrites** the whole file - use `fs.appendFile()` if you
  want to keep existing content.
- Always handle the `err` argument; a failed write is a common source of
  silent data loss bugs.
- Prefer writing complete, valid data (e.g. fully-formed JSON via
  `JSON.stringify`) rather than partial writes, to avoid corrupting the file
  if the process crashes mid-write.

---

## 3. `fs.appendFile()`

**What it does:**
Asynchronously appends data to the **end** of a file, without touching the
existing content. If the file does not exist, it is created first (same as
`writeFile`).

**Syntax:**
```js
fs.appendFile(path, data, options, callback);
```

**Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `path` | String \| Buffer \| URL \| file descriptor | Path of the file to append to |
| `data` | String \| Buffer | The content to append |
| `options` | String \| Object (optional) | Encoding, file mode, and flag (default flag `"a"` = append, create if missing) |
| `callback` | Function | `(err) => {}` - called when the append finishes or fails |

**Return value:**
`undefined`. Same callback-based pattern as `writeFile`.

**Practical example:**
```js
fs.appendFile("notes.txt", "\nA new line of text.", "utf8", (err) => {
  if (err) {
    console.error("Could not append to file:", err.message);
    return;
  }
  console.log("Content appended successfully.");
});
```

**Best practices:**
- Use this for logs, running histories, or any scenario where old data must
  be preserved.
- Remember to manually add a newline character (`\n`) if you want each
  append to start on a new line - `appendFile` does not add one for you.
- For very frequent appends (e.g. high-volume logging), consider using a
  persistent write stream (`fs.createWriteStream` with `{ flags: "a" }`)
  instead of calling `appendFile` repeatedly, since each call opens and
  closes the file.

---

## 4. `fs.unlink()`

**What it does:**
Asynchronously deletes (removes) a file from the filesystem. The name
"unlink" comes from Unix terminology - it removes the file's directory
entry ("link"); the file's data is only truly gone once no links to it
remain.

**Syntax:**
```js
fs.unlink(path, callback);
```

**Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `path` | String \| Buffer \| URL | Path of the file to delete |
| `callback` | Function | `(err) => {}` - called when deletion finishes or fails |

**Return value:**
`undefined`. Deletion success/failure is reported only via the callback's
`err` argument.

**Practical example:**
```js
fs.unlink("notes.txt", (err) => {
  if (err) {
    console.error("Could not delete file:", err.message);
    return;
  }
  console.log("File deleted successfully.");
});
```

**Best practices:**
- Always check whether the file exists (or handle the `ENOENT` error code)
  before/while deleting, since calling `unlink` on a non-existent file
  throws an error.
- `fs.unlink()` only works on files. To delete a directory, use
  `fs.rmdir()` (empty directories) or `fs.rm(path, { recursive: true })`
  (directories with content).
- Be very careful with dynamic paths built from user input - always
  validate/sanitize them first to avoid accidentally deleting the wrong
  file (a classic path-traversal security issue).

---

## Summary Table

| Method | Effect on existing file | Creates file if missing? |
|---|---|---|
| `fs.readFile()` | Reads only, no changes | No (errors if missing) |
| `fs.writeFile()` | **Overwrites** entire content | Yes |
| `fs.appendFile()` | **Preserves** content, adds to the end | Yes |
| `fs.unlink()` | Deletes the file entirely | N/A |
