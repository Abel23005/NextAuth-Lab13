import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

function getUsersFilePath(): string {
  if (process.env.VERCEL) {
    return path.join("/tmp", "users.json");
  }
  return path.join(process.cwd(), "data", "users.json");
}

function ensureUsersFile(): void {
  const usersFile = getUsersFilePath();
  const dir = path.dirname(usersFile);

  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(usersFile)) {
      fs.writeFileSync(usersFile, JSON.stringify([], null, 2));
    }
  } catch {
    // En serverless el directorio puede ser de solo lectura en algunos paths.
  }
}

function readUsers(): User[] {
  ensureUsersFile();
  const usersFile = getUsersFilePath();

  try {
    if (!fs.existsSync(usersFile)) {
      return [];
    }
    const data = fs.readFileSync(usersFile, "utf-8");
    return JSON.parse(data) as User[];
  } catch {
    return [];
  }
}

function writeUsers(users: User[]): void {
  ensureUsersFile();
  const usersFile = getUsersFilePath();

  try {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  } catch (error) {
    throw new Error("No se pudo guardar el usuario en este entorno");
  }
}

export function findUserByEmail(email: string): User | undefined {
  const users = readUsers();
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

export async function createUser(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const users = readUsers();

  if (findUserByEmail(email)) {
    throw new Error("El correo ya está registrado");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
  };

  users.push(newUser);
  writeUsers(users);
  return newUser;
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}
