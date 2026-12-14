# TaskFlow

TaskFlow is a task management application with an Express API and a React client.

## Configure MongoDB Atlas

The backend reads its MongoDB connection string from `MONGODB_URI` in `server/.env`. To connect to Atlas:

1. Create or select an Atlas cluster and a database user with access to the TaskFlow database. Atlas users and database users are separate accounts.
2. Add the backend machine's IP address to the Atlas project's IP access list.
3. In Atlas, choose the driver connection method and copy its `mongodb+srv://` connection string. Use `taskflow` as the database name and replace the username and password placeholders with the database user's credentials. Percent-encode reserved characters in credentials.
4. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` to the connection string. Set `PORT` if the default `5000` is unsuitable.
5. From the repository root, start the backend with `npm run dev:server`. The backend must connect to MongoDB before it starts listening. Its health route is `GET /api/health`.

The Atlas URI in the example uses placeholders only. Keep real connection strings and credentials in `server/.env`; `.gitignore` excludes that file. Never commit Atlas credentials or put them in client environment variables. For local MongoDB, use `mongodb://127.0.0.1:27017/taskflow` as the URI.

For current Atlas connection steps, see [Connect to a Cluster via Client Libraries](https://www.mongodb.com/docs/atlas/driver-connection/).
