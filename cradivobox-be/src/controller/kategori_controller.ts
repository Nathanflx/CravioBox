import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const getAllKategori = async (req: Request, res: Response): Promise<void> => {
  try {
    const kategori = await prisma.kategori.findMany({
      include: {
        _count: {
          select: { panduan: true }
        }
      }
    });
    res.json({ status: true, data: kategori });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

export const getKategoriById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);

    const kategori = await prisma.kategori.findUnique({
      where: { id },
      include: {
        panduan: {
          include: {
            creator: {
              select: { id: true, username: true, avatar: true }
            }
          }
        }
      }
    });

    if (!kategori) {
      res.status(404).json({ status: false, message: "Kategori tidak ditemukan" });
      return;
    }

    res.json({ status: true, data: kategori });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

export const createKategori = async (req: Request, res: Response): Promise<void> => {
  try {
    const { nama, icon } = req.body;

    // Cek apakah nama sudah ada
    const existing = await prisma.kategori.findUnique({ where: { nama } });
    if (existing) {
      res.status(400).json({ status: false, message: "Nama kategori sudah digunakan" });
      return;
    }

    const kategori = await prisma.kategori.create({
      data: { nama, icon }
    });

    res.status(201).json({
      status: true,
      message: "Kategori berhasil dibuat",
      data: kategori
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

export const updateKategori = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const { nama, icon } = req.body;

    const kategori = await prisma.kategori.findUnique({ where: { id } });
    if (!kategori) {
      res.status(404).json({ status: false, message: "Kategori tidak ditemukan" });
      return;
    }

    const updated = await prisma.kategori.update({
      where: { id },
      data: { nama, icon }
    });

    res.json({
      status: true,
      message: "Kategori berhasil diupdate",
      data: updated
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};

export const deleteKategori = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = Number(req.params.id);

    // Cek apakah kategori masih dipakai panduan
    const panduanCount = await prisma.panduan.count({
      where: { kategoriId: id }
    });

    if (panduanCount > 0) {
      res.status(400).json({
        status: false,
        message: `Kategori tidak bisa dihapus karena masih dipakai oleh ${panduanCount} panduan`
      });
      return;
    }

    await prisma.kategori.delete({ where: { id } });

    res.json({ status: true, message: "Kategori berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: false, message: "Terjadi kesalahan server" });
  }
};