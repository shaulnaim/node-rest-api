import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { User, ApiResponse } from "../types";
import { AppError } from "../middleware/errorHandler";

const users: User[] = [];

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, parsed.error.errors[0].message);
    }

    const { name, email, password } = parsed.data;

    if (users.find((u) => u.email === email)) {
      throw new AppError(409, "User with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user: User = {
      id: String(users.length + 1),
      name,
      email,
      password: hashedPassword,
      role: "user",
      createdAt: new Date().toISOString(),
    };
    users.push(user);

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "dev-secret",
      { expiresIn: "7d" }
    );

    const response: ApiResponse<{ token: string; user: Omit<User, "password"> }> = {
      success: true,
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt },
      },
      message: "User registered successfully",
    };

    res.status(201).json(response);
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, "Invalid email or password format");
    }

    const { email, password } = parsed.data;
    const user = users.find((u) => u.email === email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new AppError(401, "Invalid email or password");
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "dev-secret",
      { expiresIn: "7d" }
    );

    const response: ApiResponse<{ token: string }> = {
      success: true,
      data: { token },
      message: "Login successful",
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
};

export const getProfile = (req: Request, res: Response): void => {
  const user = users.find((u) => u.id === req.user?.userId);
  if (!user) {
    res.status(404).json({ success: false, error: "User not found" });
    return;
  }
  const { password: _, ...safeUser } = user;
  res.json({ success: true, data: safeUser });
};
