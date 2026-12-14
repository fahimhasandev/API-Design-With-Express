# Module 7 Express study notes

Follow a request through this project from the Express app to PostgreSQL and back. Use the questions at the end of each section to practise from memory.

- [Project setup and startup](#project-setup-and-startup)
- [Middleware and request data](#middleware-and-request-data)
- [Routes, controllers, and responses](#routes-controllers-and-responses)
- [PostgreSQL and user CRUD](#postgresql-and-user-crud)
- [Profiles and foreign keys](#profiles-and-foreign-keys)
- [Password hashing, login, and authorization](#password-hashing-login-and-authorization)
- [TypeScript types](#typescript-types)
- [Revision practice](#revision-practice)

## Project setup and startup

`pnpm dev` runs `tsx watch ./src/server.ts`, which runs the TypeScript entry point and restarts it when source files change. `dotenv` loads `.env` from the working directory. `PORT` defaults to `3000`, `DATABASE_URL` supplies PostgreSQL's connection string, and `JWT_SECRET_KEY` is used to sign and verify tokens. Git ignores `.env`. [Package scripts](package.json) · [Configuration](src/config/index.ts) · [Git ignore rules](.gitignore)

```ts
await initDB();

app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`);
});
```

`src/db/app.ts` builds the Express app and registers middleware and routers. `src/server.ts` controls startup. It waits for `initDB()` to finish before listening. If initialization fails, the startup handler logs the error, sets the exit code, and closes the PostgreSQL pool. [App setup](src/db/app.ts) · [Server startup](src/server.ts)

**Recall** What could happen to the first incoming request if `app.listen()` ran before `initDB()` finished?

## Middleware and request data

Middleware runs in registration order when it matches the request. This app registers its body parsers and logger before its routers. [App setup](src/db/app.ts)

```ts
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));
app.use(logger);
```

The first three calls parse JSON, plain text, and URL-encoded form data, respectively. The request's `Content-Type` determines which parser applies. A controller can then read the parsed data from `req.body`.

```ts
const log = `\nMethod: ${req.method} | URL: ${req.url} | Time: ${Date.now()}\n`;

fs.appendFile("logger.txt", log, (err) => {
  console.log(err);
});

next();
```

The logger starts appending the method, URL, and timestamp to `logger.txt`. `next()` lets Express continue while the file write finishes. If middleware neither calls `next()` nor sends a response, the request stays pending. [Logger](src/middleware/logger.ts)

| Request property | What you read from it | Example |
| --- | --- | --- |
| `req.body` | Parsed data sent in the body | `req.body.email` on login |
| `req.params` | Named parts of the route path | `req.params.id` is `"42"` for `/api/v1/users/42` |
| `req.query` | Values after `?` in the URL | `req.query.page` is `"2"` for `?page=2` |
| `req.headers` | Request metadata, including credentials | `req.headers.authorization` |

**Recall** Where would you read the user ID in `/api/v1/users/42`? Where would you read the email sent in a login request?

## Routes, controllers, and responses

The app mounts the router under a URL prefix. Each router pairs an HTTP method and a relative path with a handler. The second line below shows the `/:id` registration as a standalone call. [App setup](src/db/app.ts) · [Users router](src/modules/users/user.route.ts) · [Profiles router](src/modules/profile/profile.route.ts) · [Auth router](src/modules/auth/auth.route.ts)

```ts
app.use("/api/v1/users", userRoute);
router.get("/:id", userController.getUserByID);
```

| Method | Full path | Handler purpose |
| --- | --- | --- |
| `POST` | `/api/v1/users` | Create a user |
| `GET` | `/api/v1/users` | List users through auth middleware configured with `admin` and `agent` |
| `GET` | `/api/v1/users/:id` | Look up a user by ID |
| `PUT` | `/api/v1/users/:id` | Update a user by ID |
| `DELETE` | `/api/v1/users/:id` | Delete a user by ID |
| `POST` | `/api/v1/profiles` | Create a profile |
| `POST` | `/api/v1/auth/login` | Check credentials and issue a token if the checks pass |

For `GET /api/v1/users/42`, Express matches the prefix, the router matches `/:id`, and the controller passes `req.params.id` to the user service. The service runs SQL. The controller turns the result into an HTTP status and a JSON response, usually with `success`, `message`, and `data` on success. [Users controller](src/modules/users/user.controller.ts) · [Users service](src/modules/users/user.service.ts)

In a controller, `res.status(404).json(...)` sends the response. A `return` after that stops the handler before it reaches the success response. Keep an awaited database operation inside `try` when you want the corresponding `catch` to handle its errors. This is a practice snippet for handling a missing row.

```ts
if (result.rowCount === 0) {
  res.status(404).json({ success: false, message: "User not found" });
  return;
}
```

**Recall** Which layer reads `req.params.id`? Which layer runs the SQL? Why does the `404` branch return?

## PostgreSQL and user CRUD

`Pool` manages database connections for the app. `initDB()` creates `users` before `profiles` because the profile table references the user table. `CREATE TABLE IF NOT EXISTS` creates a missing table and leaves an existing table's schema as it is. [Database setup](src/db/index.ts)

```ts
const result = await pool.query(
  `SELECT id, name FROM users WHERE id = $1`,
  [id],
);
```

This practice query uses the same parameter pattern as the service and selects two fields. `$1` is bound to the first value in the array. Pass input as a parameter so it stays separate from the SQL text. The database driver exposes selected or returned records in `result.rows`. Use `result.rowCount` to see how many rows the statement processed, including for a `DELETE` without `RETURNING`. [Users service](src/modules/users/user.service.ts)

| Operation | SQL in the users module | What to remember |
| --- | --- | --- |
| Create | `INSERT ... RETURNING *` | `RETURNING` lets the same query return the inserted row. The service hashes the password before inserting it. |
| Read | `SELECT` or `SELECT ... WHERE id = $1` | The `WHERE` clause limits the result to the requested ID. |
| Update | `UPDATE ... SET ... WHERE id = $5 RETURNING *` | `COALESCE($1, name)` keeps the existing name when the incoming value is `NULL`. `NOW()` refreshes `updated_at`. |
| Delete | `DELETE ... WHERE id = $1` | The ID in `WHERE` limits which row can be deleted. |

The update service uses expressions such as `name ?? null` to pass SQL `NULL` when the value is omitted or `null`. This lets `COALESCE` preserve the existing value. `false` and `0` pass through `??` as supplied. [Users service](src/modules/users/user.service.ts)

**Recall** If the update sends `age: 0` and leaves out `name`, which value changes? What is the role of `$1` in the lookup query?

## Profiles and foreign keys

The profile service first looks up the supplied `user_id` in `users`, then inserts the profile. The profile router currently registers creation. The other profile operations are placeholders. [Profiles controller](src/modules/profile/profile.controller.ts) · [Profiles service](src/modules/profile/profile.service.ts) · [Profiles router](src/modules/profile/profile.route.ts)

The profile table defines `user_id INT UNIQUE REFERENCES users(id) ON DELETE CASCADE`. [Table definitions](src/db/index.ts)

- `REFERENCES users(id)` requires a matching user for each non-null `user_id`.
- `UNIQUE` allows at most one profile to point to any given user.
- `ON DELETE CASCADE` removes a linked profile when its user is deleted.
- The schema allows `user_id` to be null. The profile creation service checks for a matching user before inserting. Creating a user leaves profile creation as a separate operation.

Try reading this practice query aloud. `LEFT JOIN` keeps each user in the output even when the user has no profile, in which case `bio` is `NULL`.

```sql
SELECT u.id, u.name, p.bio
FROM users AS u
LEFT JOIN profiles AS p ON p.user_id = u.id;
```

**Recall** Which column connects the tables? What happens to an existing profile when its user is deleted?

## Password hashing, login, and authorization

### Create and verify a password

```ts
// From the user creation service
const hashPassword = await bcrypt.hash(password, 10);

// From the login service
const matchPassword = await bcrypt.compare(password, user.rows[0].password);
```

The creation service stores the bcrypt hash. The login service looks up the email and uses `bcrypt.compare()` to test the submitted password against the stored hash. The two services remove the `password` field from the records they return on successful creation and login. [Users service](src/modules/users/user.service.ts) · [Login service](src/modules/auth/auth.service.ts)

### Sign a token and verify it on a later request

```ts
const accessToken = jwt.sign(jwtPayload, config.jwtSecretKey, {
  expiresIn: "30h",
});
```

The login controller passes `req.body` to the login service. After the credential and account checks pass, that service signs a JWT containing the user's ID, name, email, and role. The token lets a later request present proof of login. `jwt.verify()` uses the secret to check the signature and checks the expiration. The payload is readable, so keep passwords and secrets out of it. [Login controller](src/modules/auth/auth.controller.ts) · [Login service](src/modules/auth/auth.service.ts) · [Auth middleware](src/middleware/auth.ts)

### Check access before calling the controller

```ts
router.get("/", auth("admin", "agent"), userController.getAllUsers);
```

`auth("admin", "agent")` returns middleware configured for those roles. The intended flow is to read the authorization header, verify the token, look up the account, check its status and role, set `req.user`, then call `next()`. The account-status and role checks in the current code are still in progress. For a practice implementation, use `401` when valid credentials are missing, `403` when an authenticated user lacks permission, and end the handler after sending either response. [Users router](src/modules/users/user.route.ts) · [Auth middleware](src/middleware/auth.ts)

**Recall** What does `bcrypt.compare()` compare? What does `jwt.verify()` check? When would you use `401` or `403`?

## TypeScript types

```ts
export interface IUser {
  email: string;
  name: string;
  password: string;
  age: number | null;
  role?: string;
}
```

`IUser` describes the payload expected by the create-user service. `age` is required and may be `null`. `role?` can be omitted. These types help TypeScript check your code. At runtime, JSON from a client still needs validation. The profile interface file is currently empty, and the profile creation service takes an `any` payload. [User interface](src/modules/users/user.interface.ts) · [Profile interface](src/modules/profile/profile.interface.ts) · [Profiles service](src/modules/profile/profile.service.ts)

```ts
type Role = "admin" | "agent" | "user";
```

`Role` limits values to those three strings. `...roles: Role[]` lets `auth` receive several roles and collect them into an array. The project's `.d.ts` file extends Express's `Request` type with `user?: JwtPayload`. The `?` reflects that some requests reach a handler without an attached user. The declaration tells TypeScript about that property. The assignment in the middleware sets its value at runtime. `import type` brings a type into the file for type checking. [Role type](src/types/index.ts) · [Request declaration](src/middleware/index.d.ts) · [Auth middleware](src/middleware/auth.ts) · [TypeScript configuration](tsconfig.json)

**Recall** Which line makes `req.user` available to the compiler? Which line gives it a value at runtime?

## Revision practice

1. Close the notes and draw the flow for `GET /api/v1/users/42` from router to controller to service to PostgreSQL. Add where the status code and JSON response are sent.
2. Write a small middleware function that prints `req.method` and `req.url`, then calls `next()`. For a quick check, start a configured local app with `pnpm dev` and run `curl -i http://localhost:3000/`. Use your configured port if it differs. The app has no `/` route, so you should see a `404` and a new `GET /` entry in `logger.txt`.
3. Write a parameterized query that selects a user's ID and name by email. Then explain which value goes in the parameter array and what the controller should do when the query returns zero rows.
4. Explain how a profile is linked to a user and what happens to it after the user is deleted. Then trace login and a later authorized request without looking at the auth section.
