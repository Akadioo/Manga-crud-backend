export default () => {
  const databaseUrl = process.env.DATABASE_URL;

  let host: string;
  let port: number;
  let username: string;
  let password: string;
  let database: string;

  if (databaseUrl) {
    try {
      const url = new URL(databaseUrl);

      host = url.hostname;
      port = url.port ? parseInt(url.port, 10) : 5432;
      username = url.username ? decodeURIComponent(url.username) : '';
      password = url.password ? decodeURIComponent(url.password) : '';
      database = url.pathname ? url.pathname.replace(/^\//, '') : '';
    } catch (err) {
      throw new Error('DATABASE_URL no es válida');
    }
  } else {
    host = process.env.DB_HOST || '';
    port = process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432;
    username = process.env.DB_USER || '';
    password = process.env.DB_PASSWORD || '';
    database = process.env.DB_DATABASE || '';
  }

  if (!host) throw new Error('DB_HOST no está definido ni en DATABASE_URL');
  if (!username) throw new Error('DB_USER no está definido ni en DATABASE_URL');
  if (!password)
    throw new Error('DB_PASSWORD no está definido ni en DATABASE_URL');
  if (!database)
    throw new Error('DB_DATABASE no está definido ni en DATABASE_URL');

  return { database: { host, port, username, password, database } };
};
