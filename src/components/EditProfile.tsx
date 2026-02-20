import React, { useState, useRef } from 'react';
import { User, Mail, Phone, MapPin, Save, X, CreditCard, Camera } from 'lucide-react';
import SecureImage from './SecureImage';

interface EditProfileProps {
  user: any;
  onClose: () => void;
  onSave: (formData: FormData) => Promise<void>; 
}

const EditProfile: React.FC<EditProfileProps> = ({ user, onClose, onSave }) => {
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone_number || '',
    address: user.address || '',
    nik: user.nik || '',
  });

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(() => {
    if (!user.profile_image) return null;
    const fileName = user.profile_image.split('/').pop();
    return `/user/avatar/${fileName}`;
  });
  
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      setPreviewUrl(URL.createObjectURL(file)); 
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('name', form.name);
    data.append('email', form.email);
    data.append('phone_number', form.phone);
    data.append('address', form.address);
    data.append('nik', form.nik);
    
    if (profileImage) {
      data.append('profile_image', profileImage);
    }

    try {
      await onSave(data);
      onClose();
    } catch (err) {
      console.error("Submit Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-black italic text-primary uppercase">Edit Profile</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex flex-col items-center mb-6">
            <div className="relative">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-primary/10 bg-gray-50 shadow-inner">
                {previewUrl ? (
                  previewUrl.startsWith('blob:') ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <SecureImage src={previewUrl} className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-primary/20">
                    <User size={48} />
                  </div>
                )}
              </div>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute bottom-1 right-1 p-2 bg-primary text-white rounded-full shadow-lg hover:scale-110 transition-transform">
                <Camera size={18} />
              </button>
              <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Identity Number (NIK)</label>
            <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-1">
              <CreditCard size={18} className="text-gray-400" />
              <input type="text" name="nik" value={form.nik} onChange={handleChange} className="w-full bg-transparent py-3 outline-none text-sm font-bold" required />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Full Name</label>
            <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-1">
              <User size={18} className="text-gray-400" />
              <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full bg-transparent py-3 outline-none text-sm font-bold" required />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Phone Number</label>
            <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-1">
              <Phone size={18} className="text-gray-400" />
              <input type="text" name="phone" value={form.phone} onChange={handleChange} className="w-full bg-transparent py-3 outline-none text-sm font-bold" />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Shipping Address</label>
            <div className="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
              <MapPin size={18} className="text-gray-400 mt-1" />
              <textarea name="address" rows={3} value={form.address} onChange={handleChange} className="w-full bg-transparent outline-none text-sm font-bold resize-none" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-gray-50">
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest hover:bg-gray-100">Cancel</button>
            <button type="submit" disabled={loading} className="flex items-center gap-2 px-8 py-2.5 bg-primary text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-lg">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;