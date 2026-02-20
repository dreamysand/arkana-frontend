import React, { useState, useEffect } from 'react'; // <--- TAMBAHKAN useState & useEffect DI SINI
import api from '@/src/lib/axios'; 

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
}

const SecureImage: React.FC<Props> = ({ src, ...props }) => {
  // Sekarang useState sudah bisa diakses
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!src) return;

    const fetchImage = async () => {
      try {
        const response = await api.get(src, { responseType: 'blob' });
        const imageUrl = URL.createObjectURL(response.data);
        setImageSrc(imageUrl);
      } catch (error) {
        console.error("Gagal memuat gambar:", error);
        setImageSrc(`https://ui-avatars.com/api/?name=?`);
      } finally {
        setLoading(false);
      }
    };

    fetchImage();

    // Cleanup untuk mencegah memory leak
    return () => {
      if (imageSrc && imageSrc.startsWith('blob:')) {
        URL.revokeObjectURL(imageSrc);
      }
    };
  }, [src]);

  if (loading && !imageSrc) {
    return <div className={`animate-pulse bg-gray-200 ${props.className}`} style={{ minHeight: '10px' }} />;
  }

  if (!imageSrc) return null;

  return <img src={imageSrc} {...props} />;
};

export default SecureImage;