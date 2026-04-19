import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { AuthRequest } from "../middleware/auth_middleware";

// Get profile sendiri
export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.id },
      select: {
        id: true,
        uuid: true,
        username: true,
        email: true,
        role: true,
        avatar: true,
        totalPoin: true,
        createdAt: true,
        profil: true
      }
    });

    if (!user) {
      res.status(404).json({ status: false, message: "User tidak ditemukan" });
      return;
    }

    res.json({ status: true, data: user });
  } catch (error) {
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

// Update profile
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { namaLengkap, umur, sekolah, bio } = req.body;

    const updatedProfil = await prisma.profil.update({
      where: { userId: req.user?.id },
      data: { namaLengkap, umur, sekolah, bio }
    });

    res.json({
      status: true,
      message: "Profil berhasil diupdate",
      data: updatedProfil
    });
  } catch (error) {
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

// Get leaderboard poin
export const getLeaderboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { totalPoin: "desc" },
      take: 10,
      select: {
        id: true,
        username: true,
        avatar: true,
        totalPoin: true,
        profil: {
          select: { namaLengkap: true }
        }
      }
    });

    res.json({ status: true, data: users });
  } catch (error) {
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

// Get semua user (admin only)
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        uuid: true,
        username: true,
        email: true,
        role: true,
        totalPoin: true,
        createdAt: true,
        profil: true
      }
    });

    res.json({ status: true, data: users });
  } catch (error) {
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};