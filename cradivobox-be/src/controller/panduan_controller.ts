import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { AuthRequest } from "../middleware/auth_middleware";

// Get semua panduan
export const getAllPanduan = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tingkat, tipe, kategoriId } = req.query;

    const panduan = await prisma.panduan.findMany({
      where: {
        ...(tingkat && { tingkat: tingkat as any }),
        ...(tipe && { tipe: tipe as any }),
        ...(kategoriId && { kategoriId: Number(kategoriId) }),
      },
      include: {
        kategori: true,
        creator: {
          select: { id: true, username: true, avatar: true }
        },
        bahan: true,
        _count: {
          select: { langkah: true, karya: true, ulasan: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json({ status: true, data: panduan });
  } catch (error) {
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

// Get detail panduan by uuid
export const getPanduanDetail = async (req: Request, res: Response): Promise<void> => {
  try {
    const uuid = req.params.uuid as string;

    const panduan = await prisma.panduan.findUnique({
      where: { uuid },
      include: {
        kategori: true,
        creator: {
          select: { id: true, username: true, avatar: true }
        },
        bahan: true,
        langkah: {
          orderBy: { urutan: "asc" }
        },
        ulasan: {
          include: {
            user: {
              select: { id: true, username: true, avatar: true }
            }
          }
        },
        _count: {
          select: { karya: true, ulasan: true }
        }
      }
    });

    if (!panduan) {
      res.status(404).json({ status: false, message: "Panduan tidak ditemukan" });
      return;
    }

    res.json({ status: true, data: panduan });
  } catch (error) {
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

// Buat panduan baru (kreator/admin)
export const createPanduan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { judul, deskripsi, thumbnail, tingkat, tipe, harga, estimasiWaktu, kategoriId, bahan, langkah } = req.body;

    const panduan = await prisma.panduan.create({
      data: {
        judul,
        deskripsi,
        thumbnail,
        tingkat,
        tipe,
        harga,
        estimasiWaktu,
        kategoriId: Number(kategoriId),
        creatorId: req.user!.id,
        bahan: {
          create: bahan
        },
        langkah: {
          create: langkah.map((l: any, index: number) => ({
            ...l,
            urutan: index + 1
          }))
        }
      },
      include: {
        bahan: true,
        langkah: true,
        kategori: true
      }
    });

    res.status(201).json({
      status: true,
      message: "Panduan berhasil dibuat",
      data: panduan
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

// Update panduan
export const updatePanduan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const uuid = req.params.uuid as string;
    const { judul, deskripsi, thumbnail, tingkat, tipe, harga, estimasiWaktu } = req.body;

    const panduan = await prisma.panduan.findUnique({ where: { uuid } });

    if (!panduan) {
      res.status(404).json({ status: false, message: "Panduan tidak ditemukan" });
      return;
    }

    if (panduan.creatorId !== req.user!.id && req.user!.role !== "admin") {
      res.status(403).json({ status: false, message: "Akses ditolak" });
      return;
    }

    const updated = await prisma.panduan.update({
      where: { uuid },
      data: { judul, deskripsi, thumbnail, tingkat, tipe, harga, estimasiWaktu }
    });

    res.json({ status: true, message: "Panduan berhasil diupdate", data: updated });
  } catch (error) {
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

// Hapus panduan
export const deletePanduan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const uuid = req.params.uuid as string;

    const panduan = await prisma.panduan.findUnique({ where: { uuid } });

    if (!panduan) {
      res.status(404).json({ status: false, message: "Panduan tidak ditemukan" });
      return;
    }

    if (panduan.creatorId !== req.user!.id && req.user!.role !== "admin") {
      res.status(403).json({ status: false, message: "Akses ditolak" });
      return;
    }

    await prisma.panduan.delete({ where: { uuid } });

    res.json({ status: true, message: "Panduan berhasil dihapus" });
  } catch (error) {
    console.log(error)
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};