import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { mkdir } from 'fs/promises';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No se proporcionó ningún archivo' },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'El archivo debe ser una imagen' },
        { status: 400 }
      );
    }

    // Validar tamaño (5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'La imagen no debe superar 5MB' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Crear nombre único para el archivo
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split('.').pop();
    const fileName = `foto-${timestamp}-${randomString}.${extension}`;

    // Crear directorio si no existe
    const uploadsDir = join(process.cwd(), 'public', 'uploads', 'fotos');
    try {
      await mkdir(uploadsDir, { recursive: true });
    } catch (error) {
      // El directorio ya existe, continuar
    }

    // Guardar el archivo
    const filePath = join(uploadsDir, fileName);
    await writeFile(filePath, buffer);

    // Retornar la URL de acceso
    const url = `/uploads/fotos/${fileName}`;

    return NextResponse.json({ 
      success: true,
      url: url,
      fileName: fileName
    });

  } catch (error) {
    console.error('Error al subir archivo:', error);
    return NextResponse.json(
      { error: 'Error al procesar el archivo' },
      { status: 500 }
    );
  }
}
