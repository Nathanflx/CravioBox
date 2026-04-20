import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, email, password, role, adminSecret } = req.body;

    // Cek apakah username/email sudah ada
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] }
    });

    if (existingUser) {
      res.status(400).json({ status: false, message: "Username atau email sudah digunakan" });
      return;
    }

    // Tentukan role
    let finalRole = role || "anak";
    if (adminSecret) {
      if (adminSecret !== process.env.ADMIN_SECRET) {
        res.status(403).json({ status: false, message: "Secret key admin tidak valid" });
        return;
      }
      finalRole = "admin";
    }

    // Validasi role yang diizinkan (tanpa adminSecret)
    const allowedRoles = ["anak", "guru", "orang_tua", "kreator"];
    if (!adminSecret && role && !allowedRoles.includes(role)) {
      res.status(400).json({ status: false, message: "Role tidak valid" });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Buat user baru
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role: finalRole,
        profil: {
          create: {
            namaLengkap: username
          }
        }
      }
    });

    res.status(201).json({
      status: true,
      message: "Registrasi berhasil",
      data: {
        id: user.id,
        uuid: user.uuid,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    // Cari user
    const user = await prisma.user.findUnique({ where: { username } });

    if (!user) {
      res.status(401).json({ status: false, message: "Username atau password salah" });
      return;
    }

    // Cek password
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      res.status(401).json({ status: false, message: "Username atau password salah" });
      return;
    }

    // Buat token
    const token = jwt.sign(
      { id: user.id, uuid: user.uuid, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    res.json({
      status: true,
      message: "Login berhasil",
      data: {
        token,
        user: {
          id: user.id,
          uuid: user.uuid,
          username: user.username,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};